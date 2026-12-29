import { createClient } from '@supabase/supabase-js';

const url = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const hasBrowserStorage = typeof window !== 'undefined' && Boolean(window.localStorage);
const REMEMBER_KEY = 'ahi-auth-remember';
const AUTH_STORAGE_KEY = 'ahi-cms-auth';

/**
 * Storage preference for Supabase Auth sessions.
 * - "Ingat saya" aktif  → sesi tersimpan di localStorage (bertahan setelah tab ditutup).
 * - Tidak aktif         → sesi tersimpan di sessionStorage (hilang saat tab ditutup).
 */
function createRememberStorage() {
  const readMarker = () => {
    try {
      return window.localStorage.getItem(REMEMBER_KEY) === '1';
    } catch {
      return false;
    }
  };
  let remember = hasBrowserStorage ? readMarker() : true;

  const primary = () => (remember ? window.localStorage : window.sessionStorage);
  const secondary = () => (remember ? window.sessionStorage : window.localStorage);

  return {
    getItem(key) {
      try {
        return primary().getItem(key) ?? secondary().getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      try {
        primary().setItem(key, value);
        secondary().removeItem(key);
      } catch {
        // Storage penuh/diblokir: Supabase akan memakai sesi in-memory.
      }
    },
    removeItem(key) {
      try {
        window.localStorage.removeItem(key);
        window.sessionStorage.removeItem(key);
      } catch {
        // Abaikan kegagalan pembersihan sesi.
      }
    },
    isRemembered() {
      return remember;
    },
    setRemember(nextValue) {
      const next = Boolean(nextValue);
      if (next === remember) return;
      remember = next;
      try {
        window.localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
        const from = secondary();
        const to = primary();
        for (let index = from.length - 1; index >= 0; index -= 1) {
          const key = from.key(index);
          if (!key) continue;
          if (key === AUTH_STORAGE_KEY || key.includes('-auth-token')) {
            const value = from.getItem(key);
            if (value !== null) {
              to.setItem(key, value);
              from.removeItem(key);
            }
          }
        }
      } catch {
        // Preferensi tetap diterapkan in-memory meski storage diblokir.
      }
    },
  };
}

export const supabaseConfigured = Boolean(
  url && anonKey && /^https?:\/\//i.test(url) && hasBrowserStorage,
);

/** Anon key publik untuk header `apikey` saat memanggil endpoint edge same-origin. */
export const supabaseAnonKey = anonKey;

export const rememberStorage = supabaseConfigured ? createRememberStorage() : null;

export const supabase = supabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        storage: rememberStorage,
        storageKey: AUTH_STORAGE_KEY,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
      global: {
        headers: { 'x-application-name': 'air-hangat-indonesia-cms' },
      },
    })
  : null;
