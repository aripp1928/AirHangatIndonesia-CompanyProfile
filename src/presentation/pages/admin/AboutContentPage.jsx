import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Field from '../../components/admin/Field.jsx';
import ImagePicker from '../../components/admin/ImagePicker.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { VALUE_ICON_OPTIONS } from '../../../domain/content.js';
import { valueIconMap } from '../../utils/icons.js';

const toDraft = (about) => ({
  eyebrow: about.eyebrow ?? '',
  title: about.title ?? '',
  titleAccent: about.titleAccent ?? '',
  intro: about.intro ?? '',
  body: about.body ?? '',
  vision: about.vision ?? '',
  missions: [...(about.missions ?? [])],
  imageMain: about.imageMain ?? '',
  imageSecondary: about.imageSecondary ?? '',
  values: (about.values ?? []).map((value) => ({ ...value })),
  stats: (about.stats ?? []).map((stat) => ({ ...stat })),
});

export default function AboutContentPage() {
  usePageTitle('Tentang Kami CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const baseline = toDraft(state.about);
  const [form, setForm] = useState(baseline);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const updateList = (listKey, index, key, value) =>
    setForm((current) => ({
      ...current,
      [listKey]: current[listKey].map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));

  const addToList = (listKey, item) =>
    setForm((current) => ({ ...current, [listKey]: [...current[listKey], item] }));

  const removeFromList = (listKey, index) =>
    setForm((current) => ({
      ...current,
      [listKey]: current[listKey].filter((_, i) => i !== index),
    }));

  const handleReset = () => {
    setForm(baseline);
    toast('Perubahan yang belum disimpan dibatalkan.', 'info');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.intro.trim()) {
      toast('Judul dan pengantar Tentang Kami wajib diisi.', 'error');
      return;
    }
    try {
      await service.updateAbout({
        ...form,
        missions: form.missions.map((mission) => mission.trim()).filter(Boolean),
        values: form.values.filter((value) => value.title.trim() && value.text.trim()),
        stats: form.stats.filter((stat) => stat.value.trim() && stat.label.trim()),
      });
      toast('Konten Tentang Kami berhasil diperbarui.');
    } catch (error) {
      toast(error.message || 'Gagal menyimpan perubahan.', 'error');
    }
  };

  return (
    <form className="admin-page" onSubmit={handleSubmit}>
      <PageHeader
        eyebrow="Konten website"
        title="Tentang Kami"
        description="Kelola cerita perusahaan, visi & misi, nilai layanan, foto instalasi, dan angka pencapaian yang tampil di beranda serta halaman Tentang Kami."
        actions={
          <>
            <Link to="/tentang-kami" target="_blank" rel="noreferrer" className="btn btn--outline-dark btn--md">
              Lihat halaman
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

      <div className="editor-main">
        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">01</span>
            <div>
              <h2>Identitas & cerita</h2>
              <p>Tampil sebagai pengantar di beranda dan bagian cerita di halaman Tentang Kami.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Eyebrow" htmlFor="about-eyebrow" full>
              <input id="about-eyebrow" type="text" value={form.eyebrow} onChange={set('eyebrow')} />
            </Field>
            <Field label="Judul" htmlFor="about-title" required>
              <input id="about-title" type="text" value={form.title} onChange={set('title')} />
            </Field>
            <Field label="Aksen judul (miring)" htmlFor="about-accent">
              <input id="about-accent" type="text" value={form.titleAccent} onChange={set('titleAccent')} />
            </Field>
            <Field label="Pengantar singkat" htmlFor="about-intro" full required>
              <textarea id="about-intro" rows="3" value={form.intro} onChange={set('intro')} />
            </Field>
            <Field
              label="Cerita lengkap"
              htmlFor="about-body"
              full
              hint="Pisahkan paragraf dengan satu baris kosong (Enter dua kali)."
            >
              <textarea id="about-body" rows="7" value={form.body} onChange={set('body')} />
            </Field>
            <Field
              label="Visi perusahaan"
              htmlFor="about-vision"
              full
              hint="Tampil pada kartu visi di halaman Tentang Kami."
            >
              <textarea id="about-vision" rows="4" value={form.vision} onChange={set('vision')} />
            </Field>
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">02</span>
            <div>
              <h2>Misi perusahaan</h2>
              <p>Daftar komitmen yang ditampilkan sebagai poin bernomor.</p>
            </div>
            <button
              type="button"
              className="btn btn--outline-dark btn--sm form-card__add"
              onClick={() => addToList('missions', '')}
              disabled={form.missions.length >= 6}
            >
              <Plus size={15} aria-hidden="true" />
              Tambah misi
            </button>
          </div>
          <div className="repeater repeater--stack">
            {form.missions.map((mission, index) => (
              <div className="repeater__row repeater__row--single" key={index}>
                <span className="repeater__index">{String(index + 1).padStart(2, '0')}</span>
                <Field label={`Misi ke-${index + 1}`} htmlFor={`about-mission-${index}`}>
                  <textarea
                    id={`about-mission-${index}`}
                    rows="2"
                    value={mission}
                    onChange={(event) => updateList('missions', index, null, event.target.value)}
                    placeholder="Tuliskan komitmen perusahaan…"
                  />
                </Field>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger repeater__remove"
                  onClick={() => removeFromList('missions', index)}
                  aria-label={`Hapus misi ke-${index + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">03</span>
            <div>
              <h2>Foto instalasi</h2>
              <p>Digunakan pada kolase foto di beranda dan halaman Tentang Kami.</p>
            </div>
          </div>
          <div className="form-grid">
            <ImagePicker
              id="about-image-main"
              label="Foto utama"
              value={form.imageMain}
              onChange={(value) => setForm((current) => ({ ...current, imageMain: value }))}
            />
            <ImagePicker
              id="about-image-secondary"
              label="Foto pendamping"
              value={form.imageSecondary}
              onChange={(value) => setForm((current) => ({ ...current, imageSecondary: value }))}
            />
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">04</span>
            <div>
              <h2>Nilai yang kami pegang</h2>
              <p>Empat kartu nilai utama tampil di beranda dan halaman Tentang Kami.</p>
            </div>
            <button
              type="button"
              className="btn btn--outline-dark btn--sm form-card__add"
              onClick={() => addToList('values', { icon: 'sparkles', title: '', text: '' })}
              disabled={form.values.length >= 6}
            >
              <Plus size={15} aria-hidden="true" />
              Tambah nilai
            </button>
          </div>
          <div className="repeater repeater--stack">
            {form.values.map((value, index) => {
              const Icon = valueIconMap[value.icon] ?? valueIconMap.sparkles;
              return (
                <div className="repeater__row repeater__row--value" key={index}>
                  <span className={`repeater__value-icon tone-${['sun', 'aqua', 'sage', 'rose'][index % 4]}`}>
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <Field label="Ikon" htmlFor={`about-value-icon-${index}`}>
                    <select
                      id={`about-value-icon-${index}`}
                      value={value.icon}
                      onChange={(event) => updateList('values', index, 'icon', event.target.value)}
                    >
                      {VALUE_ICON_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Judul" htmlFor={`about-value-title-${index}`}>
                    <input
                      id={`about-value-title-${index}`}
                      type="text"
                      value={value.title}
                      onChange={(event) => updateList('values', index, 'title', event.target.value)}
                      placeholder="Terlengkap"
                    />
                  </Field>
                  <Field label="Deskripsi" htmlFor={`about-value-text-${index}`} className="repeater__wide">
                    <input
                      id={`about-value-text-${index}`}
                      type="text"
                      value={value.text}
                      onChange={(event) => updateList('values', index, 'text', event.target.value)}
                      placeholder="Penjelasan singkat nilai tersebut"
                    />
                  </Field>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger repeater__remove"
                    onClick={() => removeFromList('values', index)}
                    aria-label={`Hapus nilai ke-${index + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel form-card">
          <div className="form-card__head">
            <span className="form-card__step">05</span>
            <div>
              <h2>Angka pencapaian</h2>
              <p>Tampil sebagai pita statistik di halaman Tentang Kami (maksimal 5 item).</p>
            </div>
            <button
              type="button"
              className="btn btn--outline-dark btn--sm form-card__add"
              onClick={() => addToList('stats', { value: '', label: '' })}
              disabled={form.stats.length >= 5}
            >
              <Plus size={15} aria-hidden="true" />
              Tambah angka
            </button>
          </div>
          <div className="repeater">
            {form.stats.map((stat, index) => (
              <div className="repeater__row" key={index}>
                <span className="repeater__index">{String(index + 1).padStart(2, '0')}</span>
                <Field label="Nilai" htmlFor={`about-stat-value-${index}`}>
                  <input
                    id={`about-stat-value-${index}`}
                    type="text"
                    value={stat.value}
                    onChange={(event) => updateList('stats', index, 'value', event.target.value)}
                    placeholder="5.000+"
                  />
                </Field>
                <Field label="Keterangan" htmlFor={`about-stat-label-${index}`}>
                  <input
                    id={`about-stat-label-${index}`}
                    type="text"
                    value={stat.label}
                    onChange={(event) => updateList('stats', index, 'label', event.target.value)}
                    placeholder="Pelanggan setia"
                  />
                </Field>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger repeater__remove"
                  onClick={() => removeFromList('stats', index)}
                  aria-label={`Hapus angka ke-${index + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
}
