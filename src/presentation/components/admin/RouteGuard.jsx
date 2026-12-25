import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { LOGIN_ROUTE } from '../../../domain/rbac.js';
import AccessDenied from './AccessDenied.jsx';

/** Route-level authentication guard: unauthenticated users go to login. */
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to={LOGIN_ROUTE} replace state={{ from: location }} />;
  }
  return <Outlet />;
}

/** Permission guard: renders an access-denied panel inside the CMS shell. */
export function RequirePermission({ permission, children }) {
  const { user, can } = useAuth();

  if (!user) return <AccessDenied />;
  if (permission && !can(permission)) return <AccessDenied />;
  return children;
}
