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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Authentication & account-management application service.
 * Semua pemeriksaan RBAC dijalankan di sini DAN ditegakkan ulang di server
 * (RLS Postgres + Edge Function admin-users) — menyembunyikan menu saja tidak cukup.
 */
export class AuthService {
  #repository;
  #user = null;
  #users = [];
  #sessionExpiresAt = null;
  #listeners = new Set();
  #activitySink = null;
  #initialized = false;
  #initPromise = null;
  #unsubscribe = null;
  #snapshot;

  constructor(repository) {
    this.#repository = repository;
    this.#snapshot = this.#buildSnapshot();
  }

  get isDemo() {
    return Boolean(this.#repository?.isDemo);
  }

  #toPublicUser(user) {
    if (!user) return null;
    const { salt, passwordHash, ...safe } = user;
    void salt;
    void passwordHash;
    return {
      ...safe,
      roleLabel: getRoleLabel(user.role),
      permissions: permissionsForRole(user.role),
    };
  }

  #buildSnapshot() {
    return {
      user: this.#toPublicUser(this.#user),
      users: this.#users.map((user) => this.#toPublicUser(user)),
      sessionExpiresAt: this.#sessionExpiresAt,
      initialized: this.#initialized,
    };
  }

  getSnapshot = () => this.#snapshot;

  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  #publish() {
    this.#snapshot = this.#buildSnapshot();
    this.#listeners.forEach((listener) => listener());
  }

  setActivitySink(sink) {
    this.#activitySink = sink;
  }

  #emitActivity(entry) {
    if (!this.#activitySink) return Promise.resolve();
    try {
      return Promise.resolve(this.#activitySink(entry)).catch(() => {});
    } catch {
      return Promise.resolve();
    }
  }

  #log(action, details, { entityType = 'auth', entityId = '', entityLabel = '', actor = null } = {}) {
    const who = this.#toPublicUser(actor ?? this.#user);
    return this.#emitActivity({
      actorId: who?.id ?? null,
      actorName: who?.name ?? 'Tamu',
      actorEmail: who?.email ?? '',
      role: who?.role ?? 'guest',
      action,
      entityType,
      entityId,
      entityLabel,
      details,
    });
  }

  #applySession(user, session) {
    if (user && user.status === 'active' && user.role) {
      this.#user = user;
      if (session?.expires_at) {
        this.#sessionExpiresAt = new Date(Number(session.expires_at) * 1000).toISOString();
      } else if (session?.expiresAt) {
        this.#sessionExpiresAt = session.expiresAt;
      } else {
        this.#sessionExpiresAt = null;
      }
      return;
    }
    this.#user = null;
    this.#sessionExpiresAt = null;
  }

  #resetSession() {
    this.#user = null;
    this.#users = [];
    this.#sessionExpiresAt = null;
  }

  async #loadUsers() {
    const profiles = await this.#repository.listProfiles();
    this.#users = Array.isArray(profiles) ? profiles : [];
  }

  #requirePermission(permission, message) {
    const actor = this.#user;
    if (!actor || actor.status !== 'active' || !hasPermission(actor.role, permission)) {
      throw new Error(message || 'Anda tidak memiliki izin untuk melakukan tindakan ini.');
    }
    return actor;
  }

  getCurrentUser = () => this.#snapshot.user;

  can = (permission) => hasPermission(this.#user?.role, permission);

  /**
   * Pulihkan sesi tersimpan (Supabase Auth / localStorage demo) dan berlangganan
   * perubahan status autentikasi. Idempoten — aman dipanggil ulang oleh React StrictMode.
   */
  initialize = async () => {
    if (this.#initialized) return this.#snapshot;
    if (this.#initPromise) return this.#initPromise;

    this.#initPromise = (async () => {
      this.#unsubscribe = this.#repository.onAuthStateChange((event, session) =>
        this.#handleAuthEvent(event, session),
      );
      try {
        const restored = await this.#repository.init();
        if (restored?.user && restored.user.status === 'active') {
          this.#applySession(restored.user, restored.session);
          try {
            await this.#loadUsers();
          } catch (error) {
            console.warn('Gagal memuat daftar pengguna awal:', error?.message ?? error);
          }
        } else {
          if (restored?.session) {
            await this.#repository.signOut().catch(() => {});
          }
          this.#applySession(null, null);
        }
      } catch (error) {
        console.warn('Gagal memulihkan sesi:', error?.message ?? error);
        this.#applySession(null, null);
      } finally {
        this.#initialized = true;
        this.#publish();
      }
      return this.#snapshot;
    })();

    try {
      return await this.#initPromise;
    } finally {
      this.#initPromise = null;
    }
  };

  /** Boleh dipanggil kapan saja; melepas listener bila aplikasi di-unmount total. */
  dispose() {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
  }

  async #handleAuthEvent(event, session) {
    if (!this.#initialized) return;

    if (event === 'SIGNED_OUT') {
      this.#resetSession();
      this.#publish();
      return;
    }

    if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
      if (this.#user && session?.expires_at) {
        this.#sessionExpiresAt = new Date(Number(session.expires_at) * 1000).toISOString();
        this.#publish();
      }
      return;
    }

    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
      const authUser = session?.user;
      if (!authUser) {
        this.#resetSession();
        this.#publish();
        return;
      }
      if (this.#user?.id === authUser.id) {
        if (session?.expires_at) {
          this.#sessionExpiresAt = new Date(Number(session.expires_at) * 1000).toISOString();
          this.#publish();
        }
        return;
      }
      const profile = typeof this.#repository.getProfile === 'function'
        ? await this.#repository.getProfile(authUser.id)
        : null;
      if (!profile || profile.status !== 'active') {
        await this.#repository.signOut().catch(() => {});
        this.#resetSession();
        this.#publish();
        return;
      }
      this.#applySession(profile, session);
      try {
        await this.#loadUsers();
      } catch (error) {
        console.warn('Gagal memuat daftar pengguna:', error?.message ?? error);
      }
      this.#publish();
    }
  }

  /** Re-validasi sesi (kedaluwarsa, akun dinonaktifkan/dihapus). */
  async validateSession() {
    if (!this.#initialized || !this.#user) return false;
    const previous = this.#toPublicUser(this.#user);
    try {
      const checked = await this.#repository.checkSession();
      if (!checked?.user || checked.user.status !== 'active') {
        this.#resetSession();
        this.#publish();
        if (previous) {
          await this.#log('auth.session_expired', 'Sesi berakhir atau akun tidak lagi aktif.', {
            actor: previous,
            entityType: 'auth',
            entityId: previous.id,
            entityLabel: previous.email,
          });
        }
        return false;
      }
      this.#applySession(checked.user, checked.session);
      this.#publish();
      return true;
    } catch {
      return false;
    }
  }

  async login(email, password, { remember = false } = {}) {
    const normalizedEmail = normalizeEmail(email);
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      throw new Error('Masukkan alamat email yang valid.');
    }
    if (!password) throw new Error('Kata sandi wajib diisi.');

    const result = await this.#repository.signIn(normalizedEmail, password, { remember });
    const user = result?.user ?? null;
    if (!user) {
      await this.#repository.signOut().catch(() => {});
      throw new Error('Profil akun belum tersedia. Hubungi Super Admin untuk melengkapi akun Anda.');
    }
    if (user.status !== 'active') {
      await this.#repository.signOut().catch(() => {});
      throw new Error('Akun ini sedang nonaktif. Hubungi Super Admin untuk mengaktifkannya kembali.');
    }

    const now = new Date().toISOString();
    this.#applySession({ ...user, lastLoginAt: now }, result.session);
    await this.#repository.markLogin().catch(() => {});
    try {
      await this.#loadUsers();
    } catch (error) {
      console.warn('Gagal memuat daftar pengguna:', error?.message ?? error);
      this.#users = [];
    }
    this.#publish();
    await this.#log('auth.login', `Masuk ke CMS sebagai ${getRoleLabel(user.role)}.`, {
      entityType: 'user',
      entityId: user.id,
      entityLabel: user.email,
    });
    return this.getCurrentUser();
  }

  async logout() {
    const actor = this.#toPublicUser(this.#user);
    if (actor) {
      await this.#log('auth.logout', 'Keluar dari CMS.', {
        actor,
        entityType: 'user',
        entityId: actor.id,
        entityLabel: actor.email,
      });
    }
    try {
      await this.#repository.signOut();
    } finally {
      this.#resetSession();
      this.#publish();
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
    if (this.#users.some((user) => normalizeEmail(user.email) === email)) {
      throw new Error('Email sudah digunakan akun lain.');
    }
    if (!canAssignRole(actor.role, role)) {
      throw new Error('Role tersebut tidak dapat diberikan oleh akun Anda.');
    }
    const passwordError = validatePassword(payload.password ?? '');
    if (passwordError) throw new Error(passwordError);

    const created = await this.#repository.createUser({
      name,
      email,
      role,
      status: payload.status === 'disabled' ? 'disabled' : 'active',
      phone: String(payload.phone ?? '').trim(),
      bio: String(payload.bio ?? '').trim(),
      password: payload.password,
    });
    await this.#loadUsers();
    this.#publish();
    await this.#log('users.created', `Akun ${email} dibuat dengan role ${getRoleLabel(role)}.`, {
      entityType: 'user',
      entityId: created?.id ?? '',
      entityLabel: email,
    });
    return this.#toPublicUser(created);
  }

  async updateUser(id, patch = {}) {
    const actor = this.#requirePermission(
      PERMISSIONS.USERS_EDIT,
      'Anda tidak memiliki izin mengedit pengguna.',
    );
    const target = this.#users.find((user) => user.id === id);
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
    const duplicate = this.#users.find((user) => normalizeEmail(user.email) === email && user.id !== id);
    if (duplicate) throw new Error('Email sudah digunakan akun lain.');

    const nextStatus = (patch.status ?? target.status) === 'disabled' ? 'disabled' : 'active';
    const activeSupers = this.#users.filter(
      (user) => user.role === ROLES.SUPER_ADMIN && user.status === 'active' && user.id !== id,
    ).length;
    const losesSuperAccess =
      target.role === ROLES.SUPER_ADMIN &&
      (nextRole !== ROLES.SUPER_ADMIN || nextStatus !== 'active');
    if (losesSuperAccess && activeSupers === 0) {
      throw new Error('Sistem harus memiliki minimal satu Super Admin aktif.');
    }

    if (patch.password) {
      const passwordError = validatePassword(patch.password, { label: 'Kata sandi baru' });
      if (passwordError) throw new Error(passwordError);
    }

    const payload = {
      name,
      email,
      role: nextRole,
      status: nextStatus,
      phone: patch.phone !== undefined ? String(patch.phone).trim() : target.phone,
      bio: patch.bio !== undefined ? String(patch.bio).trim() : target.bio,
    };
    if (patch.password) payload.password = patch.password;

    const updated = await this.#repository.updateUser(id, payload);
    const me = this.#user;
    if (me && me.id === id) {
      this.#applySession(updated, { expiresAt: this.#sessionExpiresAt });
    }
    await this.#loadUsers();
    this.#publish();
    await this.#log(
      'user.updated',
      `Akun ${updated?.email ?? email} (${getRoleLabel(updated?.role ?? nextRole)}) diperbarui.`,
      {
        entityType: 'user',
        entityId: updated?.id ?? id,
        entityLabel: updated?.email ?? email,
      },
    );
    return this.#toPublicUser(updated);
  }

  async deleteUser(id) {
    const actor = this.#requirePermission(
      PERMISSIONS.USERS_DELETE,
      'Anda tidak memiliki izin menghapus pengguna.',
    );
    const target = this.#users.find((user) => user.id === id);
    if (!target) throw new Error('Pengguna tidak ditemukan.');
    if (!canManageUser(actor, target)) {
      throw new Error('Akun ini berada di luar kewenangan Anda.');
    }
    if (target.role === ROLES.SUPER_ADMIN) {
      const otherActiveSupers = this.#users.filter(
        (user) => user.role === ROLES.SUPER_ADMIN && user.status === 'active' && user.id !== id,
      ).length;
      if (otherActiveSupers === 0) throw new Error('Super Admin aktif terakhir tidak dapat dihapus.');
    }

    await this.#repository.deleteUser(id);
    await this.#loadUsers();
    this.#publish();
    await this.#log('user.deleted', `Akun ${target.email} (${getRoleLabel(target.role)}) dihapus.`, {
      entityType: 'user',
      entityId: target.id,
      entityLabel: target.email,
    });
  }

  async updateProfile(patch = {}) {
    const actor = this.#requirePermission(
      PERMISSIONS.PROFILE_EDIT,
      'Sesi Anda tidak valid untuk mengubah profil.',
    );
    const name = patch.name !== undefined ? String(patch.name).trim() : actor.name;
    if (!name) throw new Error('Nama wajib diisi.');
    if (patch.email !== undefined) {
      const email = normalizeEmail(patch.email);
      if (!EMAIL_PATTERN.test(email)) throw new Error('Alamat email tidak valid.');
      if (email !== normalizeEmail(actor.email)) {
        throw new Error(
          'Email akun tidak dapat diubah dari halaman profil. Hubungi Super Admin melalui menu Pengguna.',
        );
      }
    }
    const phone = patch.phone !== undefined ? String(patch.phone).trim() : actor.phone;
    const bio = patch.bio !== undefined ? String(patch.bio).trim() : actor.bio;

    const updated = await this.#repository.updateOwnProfile({ name, phone, bio });
    this.#applySession({ ...updated, lastLoginAt: actor.lastLoginAt, createdAt: updated?.createdAt ?? actor.createdAt }, {
      expiresAt: this.#sessionExpiresAt,
    });
    this.#users = this.#users.map((user) => (user.id === actor.id ? { ...user, ...updated } : user));
    this.#publish();
    await this.#log('profile.updated', 'Profil akun sendiri diperbarui.', {
      entityType: 'user',
      entityId: actor.id,
      entityLabel: updated?.email ?? actor.email,
    });
    return this.#snapshot.user;
  }

  async changePassword(currentPassword, newPassword) {
    const actor = this.#requirePermission(
      PERMISSIONS.PROFILE_EDIT,
      'Sesi Anda tidak valid untuk mengubah kata sandi.',
    );
    if (!currentPassword) throw new Error('Kata sandi saat ini wajib diisi.');
    const passwordError = validatePassword(newPassword ?? '', { label: 'Kata sandi baru' });
    if (passwordError) throw new Error(passwordError);
    if (currentPassword === newPassword) {
      throw new Error('Kata sandi baru harus berbeda dari kata sandi saat ini.');
    }
    await this.#repository.changePassword(currentPassword, newPassword);
    await this.#log('profile.password_changed', 'Kata sandi akun sendiri diubah.', {
      entityType: 'user',
      entityId: actor.id,
      entityLabel: actor.email,
    });
  }

  async resetDemoAccounts() {
    this.#requirePermission(
      PERMISSIONS.SETTINGS_EDIT,
      'Hanya Super Admin yang dapat mereset akun demo.',
    );
    if (!this.isDemo) {
      throw new Error(
        'Reset akun demo tidak tersedia saat CMS terhubung ke Supabase. Kelola akun melalui menu Pengguna.',
      );
    }
    await this.#repository.resetDemoAccounts();
    const checked = await this.#repository.checkSession();
    this.#applySession(checked?.user ?? null, checked?.session ?? null);
    await this.#loadUsers();
    this.#publish();
    await this.#log('system.accounts_reset', 'Seluruh akun demo dikembalikan ke bawaan awal.', {
      entityType: 'system',
      entityId: 'auth',
      entityLabel: 'Akun pengguna',
    });
  }
}
