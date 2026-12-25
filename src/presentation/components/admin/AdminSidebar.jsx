import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  History,
  House,
  Images,
  Inbox,
  Info,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MessageSquare,
  MessageSquareQuote,
  Newspaper,
  Package,
  Settings,
  UserRound,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import BrandLogo from '../brand/BrandLogo.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { PERMISSIONS as P, defaultRouteForRole } from '../../../domain/rbac.js';
import { initials } from '../../utils/format.js';

const NAV_GROUPS = [
  {
    label: 'Ringkasan',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, permission: P.DASHBOARD_VIEW },
    ],
  },
  {
    label: 'Konten website',
    items: [
      { to: '/admin/beranda', label: 'Hero & Beranda', icon: House, permission: P.PAGES_EDIT },
      { to: '/admin/tentang', label: 'Tentang Kami', icon: Info, permission: P.PAGES_EDIT },
      { to: '/admin/jurnal', label: 'Jurnal', icon: Newspaper, countKey: 'articles', permission: P.ARTICLES_VIEW },
      { to: '/admin/testimoni', label: 'Testimoni', icon: MessageSquareQuote, countKey: 'testimonials', permission: P.TESTIMONIALS_VIEW },
    ],
  },
  {
    label: 'Katalog',
    items: [
      { to: '/admin/produk', label: 'Produk', icon: Package, countKey: 'products', permission: P.PRODUCTS_VIEW },
      { to: '/admin/kategori', label: 'Kategori', icon: LayoutGrid, countKey: 'categories', permission: P.CATEGORIES_VIEW },
      { to: '/admin/layanan', label: 'Layanan', icon: Wrench, countKey: 'services', permission: P.SERVICES_VIEW },
    ],
  },
  {
    label: 'Interaksi',
    items: [
      { to: '/admin/pesan', label: 'Pesan Masuk', icon: Inbox, unread: true, permission: P.MESSAGES_VIEW },
      { to: '/admin/komentar', label: 'Komentar', icon: MessageSquare, pendingComments: true, permission: P.COMMENTS_VIEW },
    ],
  },
  {
    label: 'Media & sistem',
    items: [
      { to: '/admin/media', label: 'Media Library', icon: Images, countKey: 'mediaAssets', permission: P.MEDIA_VIEW },
      { to: '/admin/pengguna', label: 'Pengguna', icon: Users, userCount: true, permission: P.USERS_VIEW },
      { to: '/admin/aktivitas', label: 'Log Aktivitas', icon: History, permission: P.ACTIVITY_VIEW },
      { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings, permission: P.SETTINGS_VIEW },
    ],
  },
  {
    label: 'Akun',
    items: [
      { to: '/admin/profil', label: 'Profil Saya', icon: UserRound, permission: P.PROFILE_VIEW },
    ],
  },
];

export default function AdminSidebar({ open, onClose }) {
  const { state } = useContent();
  const { user, users, can, authService } = useAuth();
  const navigate = useNavigate();

  const unread = (state.messages ?? []).filter((message) => !message.read).length;
  const pendingComments = (state.comments ?? []).filter(
    (comment) => comment.status === 'pending',
  ).length;

  const badgeFor = (item) => {
    if (item.unread) return unread > 0 ? unread : null;
    if (item.pendingComments) return pendingComments > 0 ? pendingComments : null;
    if (item.userCount) return users.length;
    if (item.countKey === 'articles' && user?.role === 'editor') {
      return (state.articles ?? []).filter((article) => article.createdBy === user.id).length;
    }
    if (item.countKey) return state[item.countKey]?.length ?? 0;
    return null;
  };

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(item.permission)),
  })).filter((group) => group.items.length > 0);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Sesi lokal tetap dibersihkan oleh AuthService meski server tidak terjangkau.
    } finally {
      onClose?.();
      navigate('/admin/login', { replace: true });
    }
  };

  return (
    <aside className={`admin-sidebar ${open ? 'is-open' : ''}`} aria-label="Navigasi CMS">
      <div className="admin-sidebar__head">
        <BrandLogo to={defaultRouteForRole(user?.role)} tone="light" compact />
        <button type="button" className="admin-sidebar__close" onClick={onClose} aria-label="Tutup menu">
          <X size={20} />
        </button>
      </div>

      <div className="admin-sidebar__workspace">
        <span className="admin-sidebar__avatar" aria-hidden="true">
          {initials(user?.name ?? 'A')}
        </span>
        <div>
          <strong>{user?.name ?? 'Pengguna CMS'}</strong>
          <span>
            <span className="admin-sidebar__workspace-dot" aria-hidden="true" />
            {user?.roleLabel ?? 'Pengguna'}
          </span>
        </div>
        <Activity size={16} className="admin-sidebar__workspace-icon" aria-hidden="true" />
      </div>

      <nav className="admin-nav">
        {visibleGroups.map((group) => (
          <div className="admin-nav__group" key={group.label}>
            <span className="admin-nav__label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              const badge = badgeFor(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {badge !== null ? (
                    <span
                      className={`admin-nav__badge ${
                        item.unread || item.pendingComments ? 'admin-nav__badge--alert' : ''
                      }`}
                    >
                      {badge}
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar__foot">
        <div className="admin-sidebar__status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>Situs aktif</strong>
            <span>Perubahan tersimpan otomatis di browser</span>
          </div>
        </div>
        <Link to="/" className="admin-sidebar__view">
          Lihat situs publik
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        <button type="button" className="admin-sidebar__logout" onClick={handleLogout}>
          <LogOut size={16} aria-hidden="true" />
          Keluar dari CMS
        </button>
      </div>
    </aside>
  );
}
