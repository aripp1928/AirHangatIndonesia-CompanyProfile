import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { authService } from '../../infrastructure/container.js';
import { hasPermission } from '../../domain/rbac.js';
import { AuthContext } from './AuthContext.js';

export default function AuthProvider({ children }) {
  const snapshot = useSyncExternalStore(
    authService.subscribe,
    authService.getSnapshot,
    authService.getSnapshot,
  );

  useEffect(() => {
    authService.validateSession();
    const timer = window.setInterval(() => authService.validateSession(), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const value = useMemo(
    () => ({
      user: snapshot.user,
      users: snapshot.users,
      sessionExpiresAt: snapshot.sessionExpiresAt,
      authService,
      can: (permission) => hasPermission(snapshot.user?.role, permission),
    }),
    [snapshot],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
