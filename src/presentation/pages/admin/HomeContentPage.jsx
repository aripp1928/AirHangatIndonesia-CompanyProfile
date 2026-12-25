import { assetUrl } from '../../utils/assetUrl.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Field from '../../components/admin/Field.jsx';
import ImagePicker from '../../components/admin/ImagePicker.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';

const toDraft = (hero) => ({
  eyebrow: hero.eyebrow ?? '',
  title: hero.title ?? '',
  titleAccent: hero.titleAccent ?? '',
  description: hero.description ?? '',
  primaryLabel: hero.primaryLabel ?? '',
  primaryHref: hero.primaryHref ?? '',
  secondaryLabel: hero.secondaryLabel ?? '',
  secondaryHref: hero.secondaryHref ?? '',
  image: hero.image ?? '',
  imageCaption: hero.imageCaption ?? '',
  badgeTitle: hero.badgeTitle ?? '',
  badgeText: hero.badgeText ?? '',
  floatTitle: hero.floatTitle ?? '',
  floatText: hero.floatText ?? '',
  stats: (hero.stats ?? []).map((stat) => ({ value: stat.value ?? '', label: stat.label ?? '' })),
});

export default function HomeContentPage() {
  usePageTitle('Hero & Beranda CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const baseline = toDraft(state.hero);
  const [form, setForm] = useState(baseline);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const setStat = (index, key, value) =>
    setForm((current) => ({
      ...current,
      stats: current.stats.map((stat, i) => (i === index ? { ...stat, [key]: value } : stat)),
    }));

  const addStat = () =>
    setForm((current) => ({ ...current, stats: [...current.stats, { value: '', label: '' }] }));

  const removeStat = (index) =>
    setForm((current) => ({ ...current, stats: current.stats.filter((_, i) => i !== index) }));

  const handleReset = () => {
    setForm(baseline);
    toast('Perubahan yang belum disimpan dibatalkan.', 'info');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      toast('Judul utama hero wajib diisi.', 'error');
      return;
    }
    try {
      await service.updateHero({
        ...form,
        stats: form.stats.filter((stat) => stat.value.trim() && stat.label.trim()),
      });
      toast('Konten hero beranda berhasil diperbarui.');
    } catch (error) {
      toast(error.message || 'Gagal menyimpan perubahan.', 'error');
    }
  };

  return (
    <form className="admin-page" onSubmit={handleSubmit}>
      <PageHeader
        eyebrow="Konten website"
        title="Hero & Beranda"
        description="Atur pesan utama, tombol aksi, visual unggulan, dan angka pencapaian yang tampil paling atas di halaman beranda."
        actions={
          <>
            <Link to="/" target="_blank" rel="noreferrer" className="btn btn--outline-dark btn--md">
              <Eye size={16} aria-hidden="true" />
              Pratinjau beranda
            </Link>
            {dirty ? (
              <button type="button" className="btn btn--ghost-dark btn--md" onClick={handleReset}>
                <RotateCcw size={15} aria-hidden="true" />
                Batalkan
              </button>
            ) : null}
            <button type="submit" className="btn btn--primary btn--md" disabled={!dirty}>
              <Save size={16} aria-hidden="true" />
              Simpan perubahan
            </button>
          </>
        }
      />

      <div className="editor-layout">
        <div className="editor-main">
          <section className="panel form-card">
            <div className="form-card__head">
              <span className="form-card__step">01</span>
              <div>
                <h2>Pesan utama</h2>
                <p>Teks yang pertama kali dibaca pengunjung saat membuka beranda.</p>
              </div>
            </div>
            <div className="form-grid">
              <Field label="Eyebrow / label kecil" htmlFor="hero-eyebrow" full hint="Tampil di atas judul dengan indikator titik berdenyut.">
                <input id="hero-eyebrow" type="text" value={form.eyebrow} onChange={set('eyebrow')} />
              </Field>
              <Field label="Judul utama" htmlFor="hero-title" required>
                <input id="hero-title" type="text" value={form.title} onChange={set('title')} />
              </Field>
              <Field label="Aksen judul (miring)" htmlFor="hero-accent" hint="Ditampilkan dengan huruf serif miring.">
                <input id="hero-accent" type="text" value={form.titleAccent} onChange={set('titleAccent')} />
              </Field>
              <Field label="Deskripsi singkat" htmlFor="hero-desc" full>
                <textarea id="hero-desc" rows="3" value={form.description} onChange={set('description')} />
              </Field>
            </div>
          </section>

          <section className="panel form-card">
            <div className="form-card__head">
              <span className="form-card__step">02</span>
              <div>
                <h2>Tombol aksi</h2>
                <p>Tombol utama mengarah ke halaman internal, tombol kedua membuka WhatsApp.</p>
              </div>
            </div>
            <div className="form-grid">
              <Field label="Label tombol utama" htmlFor="hero-primary-label">
                <input id="hero-primary-label" type="text" value={form.primaryLabel} onChange={set('primaryLabel')} />
              </Field>
              <Field label="Tujuan tombol utama" htmlFor="hero-primary-href" hint="Contoh: /produk, /kontak, atau /layanan.">
                <input id="hero-primary-href" type="text" value={form.primaryHref} onChange={set('primaryHref')} />
              </Field>
              <Field label="Label tombol kedua" htmlFor="hero-secondary-label" full>
                <input id="hero-secondary-label" type="text" value={form.secondaryLabel} onChange={set('secondaryLabel')} />
              </Field>
            </div>
          </section>

          <section className="panel form-card">
            <div className="form-card__head">
              <span className="form-card__step">03</span>
              <div>
                <h2>Visual & kartu mengambang</h2>
                <p>Gunakan gambar produk berlatar transparan agar menyatu dengan panggung hangat di hero.</p>
              </div>
            </div>
            <div className="form-grid">
              <ImagePicker
                id="hero-image"
                label="Gambar produk unggulan"
                value={form.image}
                onChange={(value) => setForm((current) => ({ ...current, image: value }))}
                hint="Disarankan gambar PNG/WebP transparan. Rasio persegi paling optimal."
              />
              <Field label="Keterangan gambar" htmlFor="hero-caption" full>
                <input id="hero-caption" type="text" value={form.imageCaption} onChange={set('imageCaption')} />
              </Field>
              <Field label="Kartu mengambang atas — judul" htmlFor="hero-badge-title">
                <input id="hero-badge-title" type="text" value={form.badgeTitle} onChange={set('badgeTitle')} />
              </Field>
              <Field label="Kartu mengambang atas — teks" htmlFor="hero-badge-text">
                <input id="hero-badge-text" type="text" value={form.badgeText} onChange={set('badgeText')} />
              </Field>
              <Field label="Kartu mengambang bawah — judul" htmlFor="hero-float-title">
                <input id="hero-float-title" type="text" value={form.floatTitle} onChange={set('floatTitle')} />
              </Field>
              <Field label="Kartu mengambang bawah — teks" htmlFor="hero-float-text">
                <input id="hero-float-text" type="text" value={form.floatText} onChange={set('floatText')} />
              </Field>
            </div>
          </section>

          <section className="panel form-card">
            <div className="form-card__head">
              <span className="form-card__step">04</span>
              <div>
                <h2>Angka pencapaian</h2>
                <p>Tampil dalam tiga kolom di bagian bawah hero. Maksimal 4 item agar tetap rapi.</p>
              </div>
              <button
                type="button"
                className="btn btn--outline-dark btn--sm form-card__add"
                onClick={addStat}
                disabled={form.stats.length >= 4}
              >
                <Plus size={15} aria-hidden="true" />
                Tambah angka
              </button>
            </div>

            <div className="repeater">
              {form.stats.map((stat, index) => (
                <div className="repeater__row" key={index}>
                  <span className="repeater__index">{String(index + 1).padStart(2, '0')}</span>
                  <Field label="Nilai" htmlFor={`hero-stat-value-${index}`}>
                    <input
                      id={`hero-stat-value-${index}`}
                      type="text"
                      value={stat.value}
                      onChange={(event) => setStat(index, 'value', event.target.value)}
                      placeholder="5.000+"
                    />
                  </Field>
                  <Field label="Keterangan" htmlFor={`hero-stat-label-${index}`}>
                    <input
                      id={`hero-stat-label-${index}`}
                      type="text"
                      value={stat.label}
                      onChange={(event) => setStat(index, 'label', event.target.value)}
                      placeholder="Pelanggan puas"
                    />
                  </Field>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger repeater__remove"
                    onClick={() => removeStat(index)}
                    aria-label={`Hapus angka ke-${index + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {!form.stats.length ? (
                <p className="repeater__empty">Belum ada angka pencapaian. Tambahkan agar hero lebih meyakinkan.</p>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="editor-aside">
          <div className="editor-preview">
            <div className="editor-preview__head">
              <span>
                <span className="pulse-dot" aria-hidden="true" />
                Pratinjau hero
              </span>
              <small>Diperbarui langsung</small>
            </div>
            <div className="editor-preview__body">
              <span className="editor-preview__eyebrow">{form.eyebrow || 'Eyebrow'}</span>
              <h3>
                {form.title || 'Judul utama'}{' '}
                <em>{form.titleAccent}</em>
              </h3>
              <p>{form.description || 'Deskripsi singkat hero akan tampil di sini.'}</p>
              <div className="editor-preview__actions">
                <span className="editor-preview__btn editor-preview__btn--primary">
                  {form.primaryLabel || 'Tombol utama'}
                </span>
                <span className="editor-preview__btn editor-preview__btn--ghost">
                  {form.secondaryLabel || 'Tombol kedua'}
                </span>
              </div>
              <div className="editor-preview__stage">
                {form.image ? <img src={assetUrl(form.image)} alt="" /> : <span>Belum ada gambar produk</span>}
                <span className="editor-preview__chip">{form.badgeTitle || 'Badge'}</span>
              </div>
              <div className="editor-preview__stats">
                {form.stats.slice(0, 4).map((stat, index) => (
                  <div key={index}>
                    <strong>{stat.value || '—'}</strong>
                    <span>{stat.label || 'Keterangan'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="editor-aside__hint">
            Ingin mengubah tema warna aksen, kontak, atau teks pengumuman atas? Buka menu{' '}
            <strong>Pengaturan</strong>.
          </p>
        </aside>
      </div>
    </form>
  );
}
