import { useContext } from 'react';
import { AuthContext } from '../providers/AuthContext.js';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return context;
}

export function usePermissions() {
  const { user, can } = useAuth();
  return {
    user,
    role: user?.role ?? null,
    roleLabel: user?.roleLabel ?? null,
    can,
    canPublish: (permission) => can(permission),
    isSuperAdmin: user?.role === 'super_admin',
    isAdmin: user?.role === 'admin',
    isEditor: user?.role === 'editor',
    isSubscriber: user?.role === 'subscriber',
  };
}
