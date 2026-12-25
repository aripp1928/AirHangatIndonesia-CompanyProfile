import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { defaultRouteForRole } from '../../../domain/rbac.js';

export default function AccessDenied() {
  const { user } = useAuth();
  const homeRoute = defaultRouteForRole(user?.role);

  return (
    <div className="panel access-denied" role="alert">
      <span className="access-denied__icon">
        <ShieldAlert size={26} aria-hidden="true" />
      </span>
      <h2>Akses terbatas</h2>
      <p>
        Akun {user?.roleLabel ?? 'Anda'} tidak memiliki izin untuk membuka halaman ini.
        Setiap menu dan tindakan di CMS dilindungi permission sesuai role — bukan sekadar
        disembunyikan dari tampilan.
      </p>
      <Link to={homeRoute} className="btn btn--primary btn--md">
        Kembali ke {user?.role === 'subscriber' ? 'profil saya' : 'dashboard'}
      </Link>
    </div>
  );
}
