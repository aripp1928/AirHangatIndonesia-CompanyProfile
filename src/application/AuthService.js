import { createId } from '../domain/content.js';
import {
  PERMISSIONS,
  ROLES,
  canAssignRole,
  canManageUser,
  getRoleLabel,
  hasPermission,
  normalizeEmail,
  permissionsForRole,
  validatePassword,
} from '../domain/rbac.js';

const SESSION_TTL = 12 * 60 * 60 * 1000;
const REMEMBER_TTL = 7 * 24 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION = 15 * 60 * 1000;

async function hashPassword(password, salt) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Browser ini tidak mendukung verifikasi kata sandi yang aman. Gunakan HTTPS atau localhost.');
  }
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else bytes.forEach((_, index) => { bytes[index] = Math.floor(Math.random() * 256); });
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function createToken() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Authentication & account-management application service.
 * Enforces RBAC at the service layer — hiding menus alone is never enough.
 */
export class AuthService {
  #repository;
  #state;
  #session = null;
  #listeners = new Set();
  #activitySink = null;
  #snapshot;

  constructor(repository) {
    this.#repository = repository;
    this.#state = repository.loadState();
    this.#session = repository.loadSession();
    if (this.#session && !this.#isSessionUsable(this.#session)) {
      this.#session = null;
      repository.clearSession();
    }
    this.#snapshot = this.#buildSnapshot();
  }

  getSnapshot = () => this.#snapshot;

  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  setActivitySink(sink) {
    this.#activitySink = sink;
  }

  #isSessionUsable(session) {
    if (!session?.token || !session?.userId || !session?.expiresAt) return false;
    if (new Date(session.expiresAt).getTime() <= Date.now()) return false;
    const user = this.#findById(session.userId);
    return Boolean(user && user.status === 'active');
  }

  #findById(id) {
    return this.#state.users.find((user) => user.id === id) ?? null;
  }

  #findByEmail(email) {
    const normalized = normalizeEmail(email);
    return this.#state.users.find((user) => normalizeEmail(user.email) === normalized) ?? null;
  }

  #currentRawUser() {
    if (!this.#session) return null;
    return this.#findById(this.#session.userId);
  }

  #toPublicUser(user) {
    if (!user) return null;
    const { salt, passwordHash, ...safe } = user;
    void salt;
    void passwordHash;
    return { ...safe, roleLabel: getRoleLabel(user.role), permissions: permissionsForRole(user.role) };
  }

  #managementUsers() {
    const actor = this.#currentRawUser();
    if (!actor) return [];
    let users = [];
    if (actor.role === ROLES.SUPER_ADMIN) users = this.#state.users;
    else if (actor.role === ROLES.ADMIN) {
      users = this.#state.users.filter(
        (user) => user.role === ROLES.EDITOR || user.role === ROLES.SUBSCRIBER,
      );
    }
    return users
      .map((user) => this.#toPublicUser(user))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }

  #buildSnapshot() {
    const current = this.#currentRawUser();
    return {
      user: this.#toPublicUser(current),
      users: this.#managementUsers(),
      sessionExpiresAt: this.#session?.expiresAt ?? null,
    };
  }

  #publish() {
    this.#snapshot = this.#buildSnapshot();
    this.#listeners.forEach((listener) => listener());
  }

  #saveState(nextState = this.#state) {
    this.#repository.saveState(nextState);
    this.#state = nextState;
  }

  #log(action, details, { entityType = 'auth', entityId = '', entityLabel = '' } = {}) {
    if (!this.#activitySink) return;
    const actor = this.#toPublicUser(this.#currentRawUser());
    try {
      this.#activitySink({
        actorId: actor?.id ?? null,
        actorName: actor?.name ?? 'Tamu',
        actorEmail: actor?.email ?? '',
        role: actor?.role ?? 'guest',
        action,
        entityType,
        entityId,
        entityLabel,
        details,
      });
    } catch {
      // Activity logging must never break authentication flows.
    }
  }

  #requirePermission(permission, message) {
    const actor = this.#currentRawUser();
    if (!actor || actor.status !== 'active' || !hasPermission(actor.role, permission)) {
      throw new Error(message || 'Anda tidak memiliki izin untuk melakukan tindakan ini.');
    }
    return actor;
  }

  getCurrentUser = () => this.#snapshot.user;

  can = (permission) => hasPermission(this.#currentRawUser()?.role, permission);

  /** Re-validate the persisted session (expiry, disabled/deleted account). */
  validateSession() {
    if (!this.#session) return false;
    if (!this.#isSessionUsable(this.#session)) {
      const actor = this.#toPublicUser(this.#findById(this.#session.userId));
      this.#session = null;
      this.#repository.clearSession();
      this.#publish();
      if (actor) {
        try {
          this.#activitySink?.({
            actorId: actor.id,
            actorName: actor.name,
            actorEmail: actor.email,
            role: actor.role,
            action: 'auth.session_expired',
            entityType: 'auth',
            entityId: actor.id,
            entityLabel: actor.email,
            details: 'Sesi berakhir atau akun tidak lagi aktif.',
          });
        } catch {
          // Ignore logging failures during session cleanup.
        }
      }
      return false;
    }
    return true;
  }

  async login(email, password, { remember = false } = {}) {
    const normalizedEmail = normalizeEmail(email);
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      throw new Error('Masukkan alamat email yang valid.');
    }
    if (!password) throw new Error('Kata sandi wajib diisi.');

    const attempts = { ...(this.#state.attempts ?? {}) };
    const record = attempts[normalizedEmail];
    if (record?.lockedUntil && new Date(record.lockedUntil).getTime() > Date.now()) {
      throw new Error('Akun terkunci sementara karena terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.');
    }

    const user = this.#findByEmail(normalizedEmail);
    const candidateHash = user ? await hashPassword(password, user.salt) : '';
    const passwordMatches = Boolean(user && candidateHash === user.passwordHash);

    if (!passwordMatches) {
      const failedCount = (record?.count ?? 0) + 1;
      attempts[normalizedEmail] = {
        count: failedCount >= MAX_FAILED_ATTEMPTS ? 0 : failedCount,
        lockedUntil:
          failedCount >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION).toISOString() : null,
        lastAttemptAt: new Date().toISOString(),
      };
      this.#saveState({ ...this.#state, attempts });
      throw new Error(
        failedCount >= MAX_FAILED_ATTEMPTS
          ? 'Email atau kata sandi salah. Akun dikunci selama 15 menit karena percobaan berulang.'
          : 'Email atau kata sandi salah.',
      );
    }

    if (user.status !== 'active') {
      throw new Error('Akun ini sedang nonaktif. Hubungi Super Admin untuk mengaktifkannya kembali.');
    }

    delete attempts[normalizedEmail];
    const now = new Date();
    const users = this.#state.users.map((item) =>
      item.id === user.id ? { ...item, lastLoginAt: now.toISOString() } : item,
    );
    this.#saveState({ ...this.#state, users, attempts });

    const session = {
      token: createToken(),
      userId: user.id,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + (remember ? REMEMBER_TTL : SESSION_TTL)).toISOString(),
    };
    this.#repository.saveSession(session);
    this.#session = session;
    this.#publish();
    this.#log('auth.login', `Masuk ke CMS sebagai ${getRoleLabel(user.role)}.`, {
      entityType: 'user',
      entityId: user.id,
      entityLabel: user.email,
    });
    return this.#snapshot.user;
  }

  logout() {
    const actor = this.#toPublicUser(this.#currentRawUser());
    this.#session = null;
    this.#repository.clearSession();
    this.#publish();
    if (actor) {
      try {
        this.#activitySink?.({
          actorId: actor.id,
          actorName: actor.name,
          actorEmail: actor.email,
          role: actor.role,
          action: 'auth.logout',
          entityType: 'user',
          entityId: actor.id,
          entityLabel: actor.email,
          details: 'Keluar dari CMS.',
        });
      } catch {
        // Ignore logging failures during logout.
      }
    }
  }

  listUsers() {
    this.#requirePermission(PERMISSIONS.USERS_VIEW, 'Anda tidak memiliki izin melihat daftar pengguna.');
    return this.#snapshot.users.map((user) => ({ ...user }));
  }

  async createUser(payload = {}) {
    const actor = this.#requirePermission(
      PERMISSIONS.USERS_CREATE,
      'Anda tidak memiliki izin membuat pengguna.',
    );
    const name = String(payload.name ?? '').trim();
    const email = normalizeEmail(payload.email ?? '');
    const role = payload.role ?? ROLES.SUBSCRIBER;
    if (!name) throw new Error('Nama pengguna wajib diisi.');
    if (!EMAIL_PATTERN.test(email)) throw new Error('Alamat email tidak valid.');
    if (this.#findByEmail(email)) throw new Error('Email sudah digunakan akun lain.');
    if (!canAssignRole(actor.role, role)) {
      throw new Error('Role tersebut tidak dapat diberikan oleh akun Anda.');
    }
    const passwordError = validatePassword(payload.password ?? '');
    if (passwordError) throw new Error(passwordError);

    const salt = createSalt();
    const user = {
      id: createId('usr'),
      name,
      email,
      role,
      status: payload.status === 'disabled' ? 'disabled' : 'active',
      phone: String(payload.phone ?? '').trim(),
      bio: String(payload.bio ?? '').trim(),
      salt,
      passwordHash: await hashPassword(payload.password, salt),
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    };
    this.#saveState({ ...this.#state, users: [...this.#state.users, user] });
    this.#publish();
    this.#log('users.created', `Akun ${email} dibuat dengan role ${getRoleLabel(role)}.`, {
      entityType: 'user',
      entityId: user.id,
      entityLabel: email,
    });
    return this.#toPublicUser(user);
  }

  async updateUser(id, patch = {}) {
    const actor = this.#requirePermission(
      PERMISSIONS.USERS_EDIT,
      'Anda tidak memiliki izin mengedit pengguna.',
    );
    const target = this.#findById(id);
    if (!target) throw new Error('Pengguna tidak ditemukan.');
    if (!canManageUser(actor, target)) {
      throw new Error('Akun ini berada di luar kewenangan Anda. Super Admin dapat mengelolanya.');
    }

    const nextRole = patch.role ?? target.role;
    if (!canAssignRole(actor.role, nextRole)) {
      throw new Error('Role tersebut tidak dapat diberikan oleh akun Anda.');
    }

    const name = patch.name !== undefined ? String(patch.name).trim() : target.name;
    const email = patch.email !== undefined ? normalizeEmail(patch.email) : target.email;
    if (!name) throw new Error('Nama pengguna wajib diisi.');
    if (!EMAIL_PATTERN.test(email)) throw new Error('Alamat email tidak valid.');
    const duplicate = this.#findByEmail(email);
    if (duplicate && duplicate.id !== id) throw new Error('Email sudah digunakan akun lain.');

    const nextStatus = patch.status ?? target.status;
    const activeSupers = this.#state.users.filter(
      (user) => user.role === ROLES.SUPER_ADMIN && user.status === 'active' && user.id !== id,
    ).length;
    const losesSuperAccess =
      target.role === ROLES.SUPER_ADMIN &&
      (nextRole !== ROLES.SUPER_ADMIN || nextStatus !== 'active');
    if (losesSuperAccess && activeSupers === 0) {
      throw new Error('Sistem harus memiliki minimal satu Super Admin aktif.');
    }

    let { salt, passwordHash } = target;
    if (patch.password) {
      const passwordError = validatePassword(patch.password, { label: 'Kata sandi baru' });
      if (passwordError) throw new Error(passwordError);
      salt = createSalt();
      passwordHash = await hashPassword(patch.password, salt);
    }

    const updated = {
      ...target,
      name,
      email,
      role: nextRole,
      status: nextStatus === 'disabled' ? 'disabled' : 'active',
      phone: patch.phone !== undefined ? String(patch.phone).trim() : target.phone,
      bio: patch.bio !== undefined ? String(patch.bio).trim() : target.bio,
      salt,
      passwordHash,
    };
    const users = this.#state.users.map((user) => (user.id === id ? updated : user));
    this.#saveState({ ...this.#state, users });

    if (updated.status !== 'active' && this.#session?.userId === id) {
      this.#session = null;
      this.#repository.clearSession();
    }
    this.#publish();
    this.#log('user.updated', `Akun ${updated.email} (${getRoleLabel(updated.role)}) diperbarui.`, {
      entityType: 'user',
      entityId: updated.id,
      entityLabel: updated.email,
    });
    return this.#toPublicUser(updated);
  }

  deleteUser(id) {
    const actor = this.#requirePermission(
      PERMISSIONS.USERS_DELETE,
      'Anda tidak memiliki izin menghapus pengguna.',
    );
    const target = this.#findById(id);
    if (!target) throw new Error('Pengguna tidak ditemukan.');
    if (!canManageUser(actor, target)) {
      throw new Error('Akun ini berada di luar kewenangan Anda.');
    }
    if (target.role === ROLES.SUPER_ADMIN) {
      const otherSupers = this.#state.users.filter(
        (user) => user.role === ROLES.SUPER_ADMIN && user.id !== id,
      ).length;
      if (otherSupers === 0) throw new Error('Super Admin terakhir tidak dapat dihapus.');
    }
    this.#saveState({ ...this.#state, users: this.#state.users.filter((user) => user.id !== id) });
    if (this.#session?.userId === id) {
      this.#session = null;
      this.#repository.clearSession();
    }
    this.#publish();
    this.#log('user.deleted', `Akun ${target.email} (${getRoleLabel(target.role)}) dihapus.`, {
      entityType: 'user',
      entityId: target.id,
      entityLabel: target.email,
    });
  }

  updateProfile(patch = {}) {
    const actor = this.#requirePermission(
      PERMISSIONS.PROFILE_EDIT,
      'Sesi Anda tidak valid untuk mengubah profil.',
    );
    const name = patch.name !== undefined ? String(patch.name).trim() : actor.name;
    const email = patch.email !== undefined ? normalizeEmail(patch.email) : actor.email;
    if (!name) throw new Error('Nama wajib diisi.');
    if (!EMAIL_PATTERN.test(email)) throw new Error('Alamat email tidak valid.');
    const duplicate = this.#findByEmail(email);
    if (duplicate && duplicate.id !== actor.id) throw new Error('Email sudah digunakan akun lain.');

    const updated = {
      ...actor,
      name,
      email,
      phone: patch.phone !== undefined ? String(patch.phone).trim() : actor.phone,
      bio: patch.bio !== undefined ? String(patch.bio).trim() : actor.bio,
    };
    this.#saveState({
      ...this.#state,
      users: this.#state.users.map((user) => (user.id === actor.id ? updated : user)),
    });
    this.#publish();
    this.#log('profile.updated', 'Profil akun sendiri diperbarui.', {
      entityType: 'user',
      entityId: actor.id,
      entityLabel: updated.email,
    });
    return this.#snapshot.user;
  }

  async changePassword(currentPassword, newPassword) {
    const actor = this.#requirePermission(
      PERMISSIONS.PROFILE_EDIT,
      'Sesi Anda tidak valid untuk mengubah kata sandi.',
    );
    const passwordError = validatePassword(newPassword ?? '', { label: 'Kata sandi baru' });
    if (passwordError) throw new Error(passwordError);
    const currentHash = await hashPassword(currentPassword ?? '', actor.salt);
    if (currentHash !== actor.passwordHash) throw new Error('Kata sandi saat ini salah.');
    if (currentPassword === newPassword) {
      throw new Error('Kata sandi baru harus berbeda dari kata sandi saat ini.');
    }
    const salt = createSalt();
    const updated = { ...actor, salt, passwordHash: await hashPassword(newPassword, salt) };
    this.#saveState({
      ...this.#state,
      users: this.#state.users.map((user) => (user.id === actor.id ? updated : user)),
    });
    this.#publish();
    this.#log('profile.password_changed', 'Kata sandi akun sendiri diubah.', {
      entityType: 'user',
      entityId: actor.id,
      entityLabel: actor.email,
    });
  }

  resetDemoAccounts() {
    this.#requirePermission(
      PERMISSIONS.SETTINGS_EDIT,
      'Hanya Super Admin yang dapat mereset akun demo.',
    );
    const previousSessionUserId = this.#session?.userId;
    this.#state = this.#repository.resetState();

    if (previousSessionUserId && this.#findById(previousSessionUserId)) {
      this.#session = {
        ...this.#session,
        expiresAt: new Date(Date.now() + SESSION_TTL).toISOString(),
      };
      this.#repository.saveSession(this.#session);
    } else {
      this.#session = null;
      this.#repository.clearSession();
    }
    this.#publish();
    this.#log('system.accounts_reset', 'Seluruh akun demo dikembalikan ke bawaan awal.', {
      entityType: 'system',
      entityId: 'auth',
      entityLabel: 'Akun pengguna',
    });
  }
}
