import { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Field from '../../components/admin/Field.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { formatDateTime, initials } from '../../utils/format.js';

const ROLE_SUMMARIES = {
  super_admin:
    'Akses penuh: mengelola seluruh konten, pengguna semua role, permission, pengaturan inti, dan log aktivitas sistem.',
  admin:
    'Mengelola konten publik, artikel, halaman, media, kategori, dan komentar. Akun Editor & Subscriber dapat dikelola secara terbatas — pengaturan inti dan akun Super Admin berada di luar kewenangan.',
  editor:
    'Membuat dan mengelola artikel milik sendiri serta media unggahan, menyimpan draf, dan mengajukannya untuk ditinjau Admin. Tidak memiliki akses ke pengaturan sistem maupun manajemen pengguna.',
  subscriber:
    'Hanya dapat melihat dan mengubah profil serta kata sandi akun milik sendiri. Dashboard pengelolaan konten tidak tersedia untuk role ini.',
};

export default function ProfilePage() {
  usePageTitle('Profil Saya');
  const { user, authService, sessionExpiresAt, isDemo } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    bio: user?.bio ?? '',
  });
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) return null;

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const setPasswordField = (field) => (event) => {
    setPasswordForm((current) => ({ ...current, [field]: event.target.value }));
    if (passwordErrors[field]) {
      setPasswordErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    if (savingProfile) return;
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama wajib diisi.';
    if (isDemo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Alamat email tidak valid.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSavingProfile(true);
    try {
      await authService.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        bio: form.bio.trim(),
      });
      toast('Profil Anda berhasil diperbarui.');
    } catch (error) {
      toast(error.message || 'Gagal memperbarui profil.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!passwordForm.current) nextErrors.current = 'Kata sandi saat ini wajib diisi.';
    if (!passwordForm.next) nextErrors.next = 'Kata sandi baru wajib diisi.';
    if (passwordForm.next && passwordForm.next !== passwordForm.confirm) {
      nextErrors.confirm = 'Konfirmasi kata sandi tidak sama.';
    }
    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSavingPassword(true);
    try {
      await authService.changePassword(passwordForm.current, passwordForm.next);
      setPasswordForm({ current: '', next: '', confirm: '' });
      toast('Kata sandi berhasil diubah.');
    } catch (error) {
      toast(error.message || 'Gagal mengubah kata sandi.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Akun saya"
        title="Profil Saya"
        description="Perbarui informasi akun dan kata sandi Anda. Perubahan berlaku untuk sesi Anda saat ini."
      />

      <div className="profile-head panel">
        <span className="profile-head__avatar" aria-hidden="true">
          {initials(user.name)}
        </span>
        <div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <span className={`role-pill role-pill--${user.role}`}>{user.roleLabel}</span>
        </div>
        <dl className="profile-head__meta">
          <div>
            <dt>Status akun</dt>
            <dd>{user.status === 'active' ? 'Aktif' : 'Nonaktif'}</dd>
          </div>
          <div>
            <dt>Terakhir masuk</dt>
            <dd>{user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Baru saja'}</dd>
          </div>
          <div>
            <dt>Sesi berakhir</dt>
            <dd>{sessionExpiresAt ? formatDateTime(sessionExpiresAt) : '—'}</dd>
          </div>
        </dl>
      </div>

      <div className="settings-grid">
        <form className="panel" onSubmit={handleProfileSubmit} noValidate>
          <div className="panel__head">
            <div>
              <span className="panel__eyebrow">
                <UserRound size={15} aria-hidden="true" />
                Informasi profil
              </span>
              <h2 className="panel__title">Data diri</h2>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Nama lengkap" htmlFor="profile-name" required error={errors.name} full>
              <input id="profile-name" type="text" value={form.name} onChange={setField('name')} />
            </Field>
            <Field
              label="Email"
              htmlFor="profile-email"
              required
              error={errors.email}
              full
              hint={isDemo ? undefined : 'Email/login hanya dapat diubah oleh Super Admin melalui menu Pengguna.'}
            >
              <input
                id="profile-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={setField('email')}
                readOnly={!isDemo}
                aria-readonly={!isDemo}
              />
            </Field>
            <Field label="Nomor telepon / WhatsApp" htmlFor="profile-phone" full>
              <input id="profile-phone" type="tel" value={form.phone} onChange={setField('phone')} />
            </Field>
            <Field label="Bio singkat" htmlFor="profile-bio" full>
              <textarea id="profile-bio" rows="3" value={form.bio} onChange={setField('bio')} />
            </Field>
          </div>
          <div className="panel__actions">
            <button type="submit" className="btn btn--primary btn--md" disabled={savingProfile}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {savingProfile ? 'Menyimpan…' : 'Simpan profil'}
            </button>
          </div>
        </form>

        <div className="profile-side">
          <form className="panel" onSubmit={handlePasswordSubmit} noValidate>
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <KeyRound size={15} aria-hidden="true" />
                  Keamanan
                </span>
                <h2 className="panel__title">Ubah kata sandi</h2>
              </div>
            </div>
            <div className="form-grid">
              <Field
                label="Kata sandi saat ini"
                htmlFor="profile-current-password"
                required
                error={passwordErrors.current}
                full
              >
                <input
                  id="profile-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={passwordForm.current}
                  onChange={setPasswordField('current')}
                />
              </Field>
              <Field
                label="Kata sandi baru"
                htmlFor="profile-new-password"
                required
                error={passwordErrors.next}
                full
                hint="Minimal 10 karakter dengan huruf kapital, huruf kecil, angka, dan simbol."
              >
                <input
                  id="profile-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.next}
                  onChange={setPasswordField('next')}
                />
              </Field>
              <Field
                label="Konfirmasi kata sandi baru"
                htmlFor="profile-confirm-password"
                required
                error={passwordErrors.confirm}
                full
              >
                <input
                  id="profile-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={passwordForm.confirm}
                  onChange={setPasswordField('confirm')}
                />
              </Field>
            </div>
            <div className="panel__actions">
              <button type="submit" className="btn btn--dark btn--md" disabled={savingPassword}>
                <KeyRound size={16} aria-hidden="true" />
                {savingPassword ? 'Memproses…' : 'Ubah kata sandi'}
              </button>
            </div>
          </form>

          <div className="panel">
            <div className="panel__head">
              <div>
                <span className="panel__eyebrow">
                  <ShieldCheck size={15} aria-hidden="true" />
                  Hak akses
                </span>
                <h2 className="panel__title">Kewenangan {user.roleLabel}</h2>
              </div>
            </div>
            <p className="panel__note panel__note--block">
              {ROLE_SUMMARIES[user.role] ?? 'Akun Anda memiliki akses terbatas sesuai role.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
