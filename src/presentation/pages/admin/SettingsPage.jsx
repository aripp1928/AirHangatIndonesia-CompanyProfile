import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Globe2,
  MapPin,
  Palette,
  Phone,
  RotateCcw,
  Save,
  Share2,
  Store,
  UserRound,
} from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Field from '../../components/admin/Field.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { THEMES, getTheme } from '../../../domain/content.js';

const toDraft = (settings) => ({
  siteName: settings.siteName ?? '',
  legalName: settings.legalName ?? '',
  tagline: settings.tagline ?? '',
  description: settings.description ?? '',
  foundedYear: settings.foundedYear ?? '',
  announcement: settings.announcement ?? '',
  phone: settings.phone ?? '',
  whatsapp: settings.whatsapp ?? '',
  landline: settings.landline ?? '',
  email: settings.email ?? '',
  address: settings.address ?? '',
  mapsUrl: settings.mapsUrl ?? '',
  hours: settings.hours ?? '',
  socials: {
    instagram: settings.socials?.instagram ?? '',
    facebook: settings.socials?.facebook ?? '',
    tiktok: settings.socials?.tiktok ?? '',
  },
  marketplaces: (settings.marketplaces ?? []).map((item) => ({ ...item })),
});

export default function SettingsPage() {
  usePageTitle('Pengaturan CMS');
  const { state, service } = useContent();
  const { authService } = useAuth();
  const { settings } = state;
  const { toast } = useToast();
  const baseline = toDraft(settings);
  const [form, setForm] = useState(baseline);
  const [resetOpen, setResetOpen] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  const activeTheme = getTheme(settings.theme);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const setSocial = (field) => (event) =>
    setForm((current) => ({
      ...current,
      socials: { ...current.socials, [field]: event.target.value },
    }));
  const setMarketplace = (index, key, value) =>
    setForm((current) => ({
      ...current,
      marketplaces: current.marketplaces.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));

  const handleTheme = (key) => {
    try {
      service.updateSettings({ theme: key });
      toast(`Tema ${getTheme(key).label} diterapkan ke seluruh halaman.`);
    } catch (error) {
      toast(error.message || 'Gagal mengganti tema.', 'error');
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.siteName.trim() || !form.email.trim() || !form.whatsapp.trim()) {
      toast('Nama situs, email, dan nomor WhatsApp wajib diisi.', 'error');
      return;
    }
    try {
      service.updateSettings({
        ...form,
        whatsapp: form.whatsapp.replace(/[^\d]/g, ''),
        marketplaces: form.marketplaces.filter((item) => item.name.trim() && item.href.trim()),
      });
      toast('Pengaturan situs berhasil disimpan.');
    } catch (error) {
      toast(error.message || 'Gagal menyimpan pengaturan.', 'error');
    }
  };

  const handleReset = () => {
    try {
      service.resetContent();
      authService.resetDemoAccounts();
      setForm(toDraft(service.getSnapshot().settings));
      setResetOpen(false);
      toast('Seluruh konten dan akun demo dikembalikan ke kondisi awal.');
    } catch (error) {
      toast(error.message || 'Gagal mereset data demo.', 'error');
    }
  };

  const themeStyle = {
    '--accent': activeTheme.accent,
    '--accent-strong': activeTheme.accentStrong,
    '--accent-hover': activeTheme.accentStrong,
    '--accent-soft': activeTheme.accentSoft,
    '--accent-contrast': activeTheme.accentContrast,
  };

  return (
    <form className="admin-page" onSubmit={handleSubmit}>
      <PageHeader
        eyebrow="Interaksi"
        title="Pengaturan Situs"
        description="Atur identitas perusahaan, tema warna, kontak, media sosial, dan kanal marketplace. Perubahan langsung diterapkan ke situs publik."
        actions={
          <button type="submit" className="btn btn--primary btn--md" disabled={!dirty}>
            <Save size={16} aria-hidden="true" />
            Simpan pengaturan
          </button>
        }
      />

      <section className="panel form-card" style={themeStyle}>
        <div className="form-card__head">
          <span className="form-card__step">
            <Palette size={18} aria-hidden="true" />
          </span>
          <div>
            <h2>Tema warna aksen</h2>
            <p>Warna aksen digunakan pada tombol, tautan, label, dan elemen dekoratif di situs publik maupun CMS.</p>
          </div>
        </div>

        <div className="theme-grid" role="radiogroup" aria-label="Pilih tema warna aksen">
          {Object.values(THEMES).map((theme) => {
            const active = settings.theme === theme.key;
            return (
              <button
                key={theme.key}
                type="button"
                role="radio"
                aria-checked={active}
                className={`theme-card ${active ? 'is-active' : ''}`}
                onClick={() => handleTheme(theme.key)}
              >
                <span className="theme-card__swatches" aria-hidden="true">
                  {theme.swatch.map((color) => (
                    <span key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="theme-card__text">
                  <strong>{theme.label}</strong>
                  <span>{theme.description}</span>
                </span>
                <span className="theme-card__check" aria-hidden="true">
                  {active ? <Check size={15} /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="theme-preview">
          <span className="theme-preview__label">Pratinjau komponen</span>
          <div className="theme-preview__row">
            <span className="btn btn--primary btn--sm">Tombol utama</span>
            <span className="btn btn--outline-dark btn--sm">Tombol garis</span>
            <span className="pill pill--accent">Label aksen</span>
            <span className="status-pill status-pill--published">
              <span className="status-pill__dot" aria-hidden="true" />
              Tayang
            </span>
          </div>
        </div>
      </section>

      <div className="settings-grid">
        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">
              <UserRound size={18} aria-hidden="true" />
            </span>
            <div>
              <h2>Identitas perusahaan</h2>
              <p>Nama, tagline, dan pengumuman yang tampil di header serta footer.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Nama situs" htmlFor="settings-site-name" required>
              <input id="settings-site-name" type="text" value={form.siteName} onChange={set('siteName')} />
            </Field>
            <Field label="Nama badan hukum" htmlFor="settings-legal-name">
              <input id="settings-legal-name" type="text" value={form.legalName} onChange={set('legalName')} />
            </Field>
            <Field label="Tagline" htmlFor="settings-tagline">
              <input id="settings-tagline" type="text" value={form.tagline} onChange={set('tagline')} />
            </Field>
            <Field label="Tahun berdiri" htmlFor="settings-founded">
              <input id="settings-founded" type="text" value={form.foundedYear} onChange={set('foundedYear')} />
            </Field>
            <Field label="Deskripsi singkat" htmlFor="settings-description" full>
              <textarea id="settings-description" rows="3" value={form.description} onChange={set('description')} />
            </Field>
            <Field label="Teks pengumuman atas" htmlFor="settings-announcement" full hint="Tampil di bilah pengumuman paling atas situs publik.">
              <input id="settings-announcement" type="text" value={form.announcement} onChange={set('announcement')} />
            </Field>
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">
              <Phone size={18} aria-hidden="true" />
            </span>
            <div>
              <h2>Kontak & lokasi</h2>
              <p>Digunakan pada tombol WhatsApp, tautan telepon, footer, dan halaman Kontak.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Nomor WhatsApp" htmlFor="settings-whatsapp" required hint="Format internasional tanpa tanda plus. Contoh: 62811178047.">
              <input id="settings-whatsapp" type="text" value={form.whatsapp} onChange={set('whatsapp')} />
            </Field>
            <Field label="Nomor telepon tampilan" htmlFor="settings-phone">
              <input id="settings-phone" type="text" value={form.phone} onChange={set('phone')} />
            </Field>
            <Field label="Telepon kantor" htmlFor="settings-landline">
              <input id="settings-landline" type="text" value={form.landline} onChange={set('landline')} />
            </Field>
            <Field label="Email" htmlFor="settings-email" required>
              <input id="settings-email" type="email" value={form.email} onChange={set('email')} />
            </Field>
            <Field label="Alamat kantor" htmlFor="settings-address" full>
              <textarea id="settings-address" rows="2" value={form.address} onChange={set('address')} />
            </Field>
            <Field label="Tautan Google Maps" htmlFor="settings-maps" full>
              <input id="settings-maps" type="url" value={form.mapsUrl} onChange={set('mapsUrl')} />
            </Field>
            <Field label="Jam layanan" htmlFor="settings-hours" full>
              <input id="settings-hours" type="text" value={form.hours} onChange={set('hours')} />
            </Field>
          </div>
          <div className="settings-preview-lines">
            <span>
              <MapPin size={15} aria-hidden="true" />
              {form.address || 'Alamat belum diisi'}
            </span>
            <span>
              <Clock size={15} aria-hidden="true" />
              {form.hours || 'Jam layanan belum diisi'}
            </span>
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">
              <Share2 size={18} aria-hidden="true" />
            </span>
            <div>
              <h2>Media sosial</h2>
              <p>Tautan ikon media sosial di footer. Kosongkan bila tidak digunakan.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Instagram" htmlFor="settings-instagram" full>
              <input id="settings-instagram" type="url" value={form.socials.instagram} onChange={setSocial('instagram')} placeholder="https://instagram.com/…" />
            </Field>
            <Field label="Facebook" htmlFor="settings-facebook" full>
              <input id="settings-facebook" type="url" value={form.socials.facebook} onChange={setSocial('facebook')} placeholder="https://facebook.com/…" />
            </Field>
            <Field label="TikTok" htmlFor="settings-tiktok" full>
              <input id="settings-tiktok" type="url" value={form.socials.tiktok} onChange={setSocial('tiktok')} placeholder="https://tiktok.com/@…" />
            </Field>
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">
              <Store size={18} aria-hidden="true" />
            </span>
            <div>
              <h2>Kanal marketplace</h2>
              <p>Tautan toko resmi yang tampil di bagian bawah footer.</p>
            </div>
          </div>
          <div className="marketplace-rows">
            {form.marketplaces.map((marketplace, index) => (
              <div className="marketplace-row" key={marketplace.name || index}>
                <img src={marketplace.icon} alt="" width="26" height="26" />
                <Field label="Nama" htmlFor={`settings-marketplace-name-${index}`}>
                  <input
                    id={`settings-marketplace-name-${index}`}
                    type="text"
                    value={marketplace.name}
                    onChange={(event) => setMarketplace(index, 'name', event.target.value)}
                  />
                </Field>
                <Field label="URL toko" htmlFor={`settings-marketplace-href-${index}`}>
                  <input
                    id={`settings-marketplace-href-${index}`}
                    type="url"
                    value={marketplace.href}
                    onChange={(event) => setMarketplace(index, 'href', event.target.value)}
                  />
                </Field>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel danger-zone">
        <div className="danger-zone__text">
          <span className="danger-zone__icon">
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <div>
            <h2>Reset data demo</h2>
            <p>
              Kembalikan seluruh konten — produk, artikel, layanan, testimoni, pesan, pengaturan, dan akun demo —
              ke kondisi awal. Semua perubahan yang Anda buat di browser ini akan hilang.
            </p>
          </div>
        </div>
        <button type="button" className="btn btn--danger btn--md" onClick={() => setResetOpen(true)}>
          <RotateCcw size={16} aria-hidden="true" />
          Reset ke data awal
        </button>
      </section>

      <p className="settings-foot-note">
        <Globe2 size={15} aria-hidden="true" />
        Semua data CMS demo tersimpan di <code>localStorage</code> browser ini dan tidak dikirim ke server.
      </p>

      <ConfirmDialog
        open={resetOpen}
        title="Reset seluruh data CMS?"
        message="Seluruh perubahan konten yang tersimpan di browser ini akan diganti dengan data demo awal. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, reset semua data"
        onConfirm={handleReset}
        onClose={() => setResetOpen(false)}
      />
    </form>
  );
}
