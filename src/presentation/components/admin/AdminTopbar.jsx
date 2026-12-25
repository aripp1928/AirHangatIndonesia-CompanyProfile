import { Link, useLocation } from 'react-router-dom';
import { Bell, ExternalLink, Menu, UserRound } from 'lucide-react';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { PERMISSIONS as P } from '../../../domain/rbac.js';
import { initials } from '../../utils/format.js';

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/beranda': 'Hero & Beranda',
  '/admin/tentang': 'Tentang Kami',
  '/admin/testimoni': 'Testimoni',
  '/admin/produk': 'Produk',
  '/admin/kategori': 'Kategori',
  '/admin/layanan': 'Layanan',
  '/admin/jurnal': 'Jurnal',
  '/admin/pesan': 'Pesan Masuk',
  '/admin/komentar': 'Komentar',
  '/admin/media': 'Media Library',
  '/admin/pengguna': 'Pengguna',
  '/admin/aktivitas': 'Log Aktivitas',
  '/admin/profil': 'Profil Saya',
  '/admin/pengaturan': 'Pengaturan',
};

export default function AdminTopbar({ onMenu }) {
  const { pathname } = useLocation();
  const { state } = useContent();
  const { user, can } = useAuth();
  const unread = (state.messages ?? []).filter((message) => !message.read).length;
  const title = PAGE_TITLES[pathname] ?? 'Workspace';

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left">
        <button type="button" className="icon-btn admin-topbar__menu" onClick={onMenu} aria-label="Buka menu">
          <Menu size={20} />
        </button>
        <div className="admin-topbar__crumb">
          <span>Workspace</span>
          <span className="admin-topbar__slash">/</span>
          <strong>{title}</strong>
        </div>
      </div>

      <div className="admin-topbar__right">
        <span className="admin-topbar__role-chip">{user?.roleLabel ?? 'Pengguna'}</span>
        <Link to="/" target="_blank" rel="noreferrer" className="btn btn--outline-dark btn--sm admin-topbar__view">
          <span>Lihat situs</span>
          <ExternalLink size={15} aria-hidden="true" />
        </Link>
        {can(P.MESSAGES_VIEW) ? (
          <Link to="/admin/pesan" className="icon-btn admin-topbar__bell" aria-label={`${unread} pesan belum dibaca`}>
            <Bell size={19} />
            {unread > 0 ? <span className="admin-topbar__bell-count">{unread}</span> : null}
          </Link>
        ) : (
          <Link to="/admin/profil" className="icon-btn admin-topbar__bell" aria-label="Profil saya">
            <UserRound size={19} />
          </Link>
        )}
        <Link to="/admin/profil" className="admin-topbar__user" aria-label="Buka profil saya">
          <span className="admin-topbar__avatar" aria-hidden="true">
            {initials(user?.name ?? 'A')}
          </span>
          <span className="admin-topbar__user-text">
            <strong>{user?.name ?? 'Pengguna'}</strong>
            <span>{user?.roleLabel ?? 'CMS'}</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
