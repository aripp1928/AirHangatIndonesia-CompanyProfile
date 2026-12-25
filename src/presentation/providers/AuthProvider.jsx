import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { authService, runtimeMode } from '../../infrastructure/container.js';
import { hasPermission } from '../../domain/rbac.js';
import { AuthContext } from './AuthContext.js';

export default function AuthProvider({ children }) {
  const snapshot = useSyncExternalStore(
    authService.subscribe,
    authService.getSnapshot,
    authService.getSnapshot,
  );

  useEffect(() => {
    authService.initialize();
    // Re-validasi sesi berkala agar akun yang dinonaktifkan/dihapus segera keluar.
    const timer = window.setInterval(() => authService.validateSession(), 60_000);
    const onFocus = () => authService.validateSession();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const value = useMemo(
    () => ({
      user: snapshot.user,
      users: snapshot.users,
      sessionExpiresAt: snapshot.sessionExpiresAt,
      initialized: snapshot.initialized,
      isDemo: runtimeMode === 'demo',
      authService,
      can: (permission) => hasPermission(snapshot.user?.role, permission),
    }),
    [snapshot],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
