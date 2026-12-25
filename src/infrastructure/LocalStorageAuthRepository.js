import { AuthRepository } from '../domain/AuthRepository.js';
import { createId } from '../domain/content.js';
import { normalizeEmail } from '../domain/rbac.js';
import { seedUsers } from './seedUsers.js';

const STATE_KEY = 'ahi-cms-users-v1';
const SESSION_KEY = 'ahi-cms-session-v1';
const SESSION_TTL = 12 * 60 * 60 * 1000;
const REMEMBER_TTL = 7 * 24 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION = 15 * 60 * 1000;

const clone = (value) => JSON.parse(JSON.stringify(value));

function defaultState() {
  return { users: clone(seedUsers), attempts: {} };
}

function normalizeState(parsed) {
  const fallback = defaultState();
  if (!parsed || typeof parsed !== 'object') return fallback;
  return {
    users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : fallback.users,
    attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
  };
}

function toProfile(user) {
  if (!user) return null;
  const { salt, passwordHash, ...safe } = user;
  void salt;
  void passwordHash;
  return safe;
}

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

/**
 * Adapter demo lokal (localStorage) untuk AuthRepository.
 * Hanya dipakai bila VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY tidak diisi.
 * Produksi selalu memakai Supabase Auth.
 */
export class LocalStorageAuthRepository extends AuthRepository {
  isDemo = true;
  #stateKey;
  #sessionKey;

  constructor(stateKey = STATE_KEY, sessionKey = SESSION_KEY) {
    super();
    this.#stateKey = stateKey;
    this.#sessionKey = sessionKey;
  }

  loadState() {
    try {
      const raw = window.localStorage.getItem(this.#stateKey);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  #saveState(state) {
    window.localStorage.setItem(this.#stateKey, JSON.stringify(state));
  }

  loadSession() {
    try {
      const raw = window.localStorage.getItem(this.#sessionKey);
      if (!raw) return null;
      const session = JSON.parse(raw);
      return session && typeof session === 'object' ? session : null;
    } catch {
      return null;
    }
  }

  #saveSession(session) {
    window.localStorage.setItem(this.#sessionKey, JSON.stringify(session));
  }

  clearSession() {
    try {
      window.localStorage.removeItem(this.#sessionKey);
    } catch {
      // Session clearing should never block logout.
    }
  }

  #findById(state, id) {
    return state.users.find((user) => user.id === id) ?? null;
  }

  #findByEmail(state, email) {
    const normalized = normalizeEmail(email);
    return state.users.find((user) => normalizeEmail(user.email) === normalized) ?? null;
  }

  #usableSession(state, session) {
    if (!session?.token || !session?.userId || !session?.expiresAt) return null;
    if (new Date(session.expiresAt).getTime() <= Date.now()) return null;
    const user = this.#findById(state, session.userId);
    if (!user || user.status !== 'active') return null;
    return user;
  }

  async init() {
    const state = this.loadState();
    const session = this.loadSession();
    const user = this.#usableSession(state, session);
    if (!user) {
      if (session) this.clearSession();
      return { user: null, session: null };
    }
    return { user: toProfile(user), session };
  }

  onAuthStateChange() {
    return () => {};
  }

  async checkSession() {
    const state = this.loadState();
    const session = this.loadSession();
    const user = this.#usableSession(state, session);
    if (!user) {
      if (session) this.clearSession();
      return { user: null, session: null };
    }
    return { user: toProfile(user), session };
  }

  async signIn(email, password, { remember = false } = {}) {
    const normalizedEmail = normalizeEmail(email);
    const state = this.loadState();
    const attempts = { ...(state.attempts ?? {}) };
    const record = attempts[normalizedEmail];
    if (record?.lockedUntil && new Date(record.lockedUntil).getTime() > Date.now()) {
      throw new Error('Akun terkunci sementara karena terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.');
    }

    const user = this.#findByEmail(state, normalizedEmail);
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
      this.#saveState({ ...state, attempts });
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
    const updated = { ...user, lastLoginAt: now.toISOString() };
    const users = state.users.map((item) => (item.id === user.id ? updated : item));
    this.#saveState({ ...state, users, attempts });

    const session = {
      token: createToken(),
      userId: user.id,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + (remember ? REMEMBER_TTL : SESSION_TTL)).toISOString(),
    };
    this.#saveSession(session);
    return { user: toProfile(updated), session };
  }

  async signOut() {
    this.clearSession();
  }

  async markLogin() {
    const state = this.loadState();
    const session = this.loadSession();
    if (!session?.userId) return;
    const now = new Date().toISOString();
    this.#saveState({
      ...state,
      users: state.users.map((user) => (user.id === session.userId ? { ...user, lastLoginAt: now } : user)),
    });
  }

  async listProfiles() {
    return this.loadState().users.map(toProfile);
  }

  async updateOwnProfile(patch = {}) {
    const state = this.loadState();
    const session = this.loadSession();
    const actor = this.#usableSession(state, session);
    if (!actor) throw new Error('Sesi Anda tidak valid untuk mengubah profil.');
    const updated = {
      ...actor,
      name: patch.name !== undefined ? String(patch.name).trim() : actor.name,
      phone: patch.phone !== undefined ? String(patch.phone).trim() : actor.phone,
      bio: patch.bio !== undefined ? String(patch.bio).trim() : actor.bio,
    };
    this.#saveState({
      ...state,
      users: state.users.map((user) => (user.id === actor.id ? updated : user)),
    });
    return toProfile(updated);
  }

  async changePassword(currentPassword, newPassword) {
    const state = this.loadState();
    const session = this.loadSession();
    const actor = this.#usableSession(state, session);
    if (!actor) throw new Error('Sesi Anda tidak valid untuk mengubah kata sandi.');
    const currentHash = await hashPassword(currentPassword ?? '', actor.salt);
    if (currentHash !== actor.passwordHash) throw new Error('Kata sandi saat ini salah.');
    const salt = createSalt();
    const updated = { ...actor, salt, passwordHash: await hashPassword(newPassword, salt) };
    this.#saveState({
      ...state,
      users: state.users.map((user) => (user.id === actor.id ? updated : user)),
    });
  }

  async createUser(payload = {}) {
    const state = this.loadState();
    const salt = createSalt();
    const user = {
      id: createId('usr'),
      name: String(payload.name ?? '').trim(),
      email: normalizeEmail(payload.email ?? ''),
      role: payload.role ?? 'subscriber',
      status: payload.status === 'disabled' ? 'disabled' : 'active',
      phone: String(payload.phone ?? '').trim(),
      bio: String(payload.bio ?? '').trim(),
      salt,
      passwordHash: await hashPassword(payload.password, salt),
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    };
    this.#saveState({ ...state, users: [...state.users, user] });
    return toProfile(user);
  }

  async updateUser(id, patch = {}) {
    const state = this.loadState();
    const target = this.#findById(state, id);
    if (!target) throw new Error('Pengguna tidak ditemukan.');

    let { salt, passwordHash } = target;
    if (patch.password) {
      salt = createSalt();
      passwordHash = await hashPassword(patch.password, salt);
    }

    const updated = {
      ...target,
      name: patch.name !== undefined ? String(patch.name).trim() : target.name,
      email: patch.email !== undefined ? normalizeEmail(patch.email) : target.email,
      role: patch.role ?? target.role,
      status: (patch.status ?? target.status) === 'disabled' ? 'disabled' : 'active',
      phone: patch.phone !== undefined ? String(patch.phone).trim() : target.phone,
      bio: patch.bio !== undefined ? String(patch.bio).trim() : target.bio,
      salt,
      passwordHash,
    };
    this.#saveState({
      ...state,
      users: state.users.map((user) => (user.id === id ? updated : user)),
    });
    return toProfile(updated);
  }

  async deleteUser(id) {
    const state = this.loadState();
    this.#saveState({ ...state, users: state.users.filter((user) => user.id !== id) });
  }

  async resetDemoAccounts() {
    const next = defaultState();
    try {
      window.localStorage.setItem(this.#stateKey, JSON.stringify(next));
    } catch {
      // Fall through with the in-memory seed state.
    }
    return next.users.map(toProfile);
  }
}
