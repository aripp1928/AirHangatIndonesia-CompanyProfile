import { AuthRepository } from '../domain/AuthRepository.js';
import { seedUsers } from './seedUsers.js';

const STATE_KEY = 'ahi-cms-users-v1';
const SESSION_KEY = 'ahi-cms-session-v1';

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

/**
 * LocalStorage adapter for the AuthRepository port.
 * Demo note: credential verification happens in the browser because this
 * build ships without a backend. A production deployment must move this
 * adapter behind a server API.
 */
export class LocalStorageAuthRepository extends AuthRepository {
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

  saveState(state) {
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

  saveSession(session) {
    window.localStorage.setItem(this.#sessionKey, JSON.stringify(session));
  }

  clearSession() {
    try {
      window.localStorage.removeItem(this.#sessionKey);
    } catch {
      // Session clearing should never block logout.
    }
  }

  resetState() {
    const next = defaultState();
    try {
      window.localStorage.setItem(this.#stateKey, JSON.stringify(next));
    } catch {
      // Fall through with the in-memory seed state.
    }
    return next;
  }
}
