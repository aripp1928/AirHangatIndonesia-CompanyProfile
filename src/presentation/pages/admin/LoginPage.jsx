import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../../components/brand/BrandLogo.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { defaultRouteForRole, getRoleLabel } from '../../../domain/rbac.js';
import { demoCredentials } from '../../../infrastructure/seedUsers.js';

export default function LoginPage() {
  usePageTitle('Masuk CMS');
  const { user, authService, isDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const from = location.state?.from?.pathname;
  const targetRoute = user
    ? from && from !== '/admin/login'
      ? from
      : defaultRouteForRole(user.role)
    : null;

  if (user) return <Navigate to={targetRoute} replace />;

  const fillDemoAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const loggedIn = await authService.login(email, password, { remember });
      const destination =
        from && from !== '/admin/login' ? from : defaultRouteForRole(loggedIn.role);
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__glow" aria-hidden="true" />
      <main className="auth-shell">
        <section className="auth-card" aria-labelledby="auth-title">
          <BrandLogo to="/" />
          <span className="eyebrow auth-card__eyebrow">
            <span className="eyebrow__line" aria-hidden="true" />
            Portal CMS
          </span>
          <h1 id="auth-title">Masuk ke dashboard</h1>
          <p className="auth-card__intro">
            Kelola konten, media, pengguna, dan pengaturan PT Air Hangat Indonesia dengan
            hak akses sesuai role Anda.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email</label>
              <div className="auth-input">
                <Mail size={17} aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@airhangatindonesia.com"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Kata sandi</label>
              <div className="auth-input">
                <Lock size={17} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                />
                <button
                  type="button"
                  className="auth-input__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="auth-form__row">
              <label className="auth-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Ingat saya selama 7 hari</span>
              </label>
              <span className="auth-form__hint">Sesi default berakhir dalam 12 jam</span>
            </div>

            {error ? (
              <p className="auth-error" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle size={18} className="spin" aria-hidden="true" />
                  Memverifikasi…
                </>
              ) : (
                <>
                  <KeyRound size={18} aria-hidden="true" />
                  Masuk ke CMS
                </>
              )}
            </button>
          </form>

          <p className="auth-card__security">
            <ShieldCheck size={15} aria-hidden="true" />
            {isDemo
              ? 'Dilindungi validasi sesi, penguncian percobaan masuk, dan permission per role.'
              : 'Dilindungi Supabase Auth, sesi otomatis diperbarui, RLS, dan permission per role.'}
          </p>
        </section>

        <aside className="auth-demo" aria-labelledby="auth-demo-title">
          {isDemo ? (
            <>
              <span className="auth-demo__badge">
                <Sparkles size={15} aria-hidden="true" />
                Mode demo lokal
              </span>
              <h2 id="auth-demo-title">Coba setiap tingkatan akses</h2>
              <p>
                Klik salah satu role untuk mengisi kredensialnya, lalu tekan “Masuk ke CMS”.
                Semua akun dapat diubah kata sandinya dari halaman Profil.
              </p>
              <div className="auth-demo__list">
                {demoCredentials.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    className="auth-demo__item"
                    onClick={() => fillDemoAccount(account)}
                  >
                    <span>
                      <strong>{getRoleLabel(account.role)}</strong>
                      <small>
                        {account.email} · {account.password}
                      </small>
                    </span>
                    <span className="auth-demo__cta">Pakai akun</span>
                  </button>
                ))}
              </div>
              <p className="auth-demo__note">
                Mode demo berjalan tanpa backend sehingga konten hanya tersimpan di browser ini.
                Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> untuk
                mengaktifkan autentikasi, Postgres, dan Storage Supabase.
              </p>
            </>
          ) : (
            <>
              <span className="auth-demo__badge">
                <ShieldCheck size={15} aria-hidden="true" />
                Autentikasi produksi aktif
              </span>
              <h2 id="auth-demo-title">Akses aman berbasis role</h2>
              <p>
                Kata sandi diverifikasi langsung oleh Supabase Auth dan tidak pernah disimpan di
                browser. Sesi dikelola dengan token yang diperbarui otomatis, sementara hak akses
                setiap role ditegakkan di server melalui Row Level Security.
              </p>
              <p className="auth-demo__note">
                Lupa kata sandi atau butuh akun baru? Hubungi Super Admin agar akun Anda dibuatkan
                melalui menu Pengguna. Setelah masuk, kata sandi dapat diubah dari halaman Profil.
              </p>
            </>
          )}
        </aside>
      </main>
    </div>
  );
}
