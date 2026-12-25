import { Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import AdminTopbar from '../components/admin/AdminTopbar.jsx';
import { useContent } from '../hooks/useContent.js';
import { useAuth } from '../hooks/useAuth.js';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll.js';
import { useEscapeKey } from '../hooks/useEscapeKey.js';
import { PROFILE_ROUTE, ROLES, getRoleLabel } from '../../domain/rbac.js';
import { getTheme } from '../../domain/content.js';

export default function AdminLayout() {
  const { state } = useContent();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useLockBodyScroll(menuOpen);
  useEscapeKey(menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Subscribers may only access their own profile — never the content CMS.
  if (user?.role === ROLES.SUBSCRIBER && pathname !== PROFILE_ROUTE) {
    return <Navigate to={PROFILE_ROUTE} replace />;
  }

  const theme = getTheme(state.settings.theme);
  const themeStyle = {
    '--accent': theme.accent,
    '--accent-strong': theme.accentStrong,
    '--accent-hover': theme.accentStrong,
    '--accent-soft': theme.accentSoft,
    '--accent-contrast': theme.accentContrast,
  };

  return (
    <div className="admin" style={themeStyle}>
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen ? (
        <button
          type="button"
          className="admin__scrim"
          onClick={() => setMenuOpen(false)}
          aria-label="Tutup menu navigasi"
        />
      ) : null}
      <div className="admin__main">
        <AdminTopbar onMenu={() => setMenuOpen(true)} />
        <main className="admin__content">
          <Suspense fallback={<div className="admin-loading">Memuat halaman CMS…</div>}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="admin__footer">
          <span>© {new Date().getFullYear()} PT Air Hangat Indonesia</span>
          <span>Masuk sebagai {getRoleLabel(user?.role)} · Company Profile CMS</span>
        </footer>
      </div>
    </div>
  );
}
