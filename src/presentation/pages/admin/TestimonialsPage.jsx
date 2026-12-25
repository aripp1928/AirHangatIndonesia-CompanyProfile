import { useMemo, useState } from 'react';
import { Pencil, Plus, Quote, Search, Trash2, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import StatusPill from '../../components/admin/StatusPill.jsx';
import StatusFields from '../../components/admin/StatusFields.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import RatingStars from '../../components/ui/RatingStars.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { toDateTimeLocalValue } from '../../../domain/content.js';

const EMPTY = {
  name: '',
  role: '',
  location: '',
  quote: '',
  rating: 5,
  product: '',
  tone: 'sun',
  status: 'published',
  publishAt: '',
  submittedForReview: false,
};

const TONES = [
  { value: 'sun', label: 'Biru Langit (cerah)' },
  { value: 'aqua', label: 'Biru Primer (laut)' },
  { value: 'sage', label: 'Sian (biru kehijauan)' },
  { value: 'sky', label: 'Indigo (biru tua)' },
  { value: 'stone', label: 'Abu Kebiruan (netral)' },
  { value: 'clay', label: 'Magenta (aksen)' },
  { value: 'rose', label: 'Merah Muda (magenta lembut)' },
];

export default function TestimonialsPage() {
  usePageTitle('Testimoni CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.testimonials.filter((item) => {
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const haystack = `${item.name} ${item.role} ${item.location} ${item.product} ${item.quote}`.toLowerCase();
      return matchStatus && (!needle || haystack.includes(needle));
    });
  }, [state.testimonials, query, statusFilter]);

  const set = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: field === 'rating' ? Number(value) : value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      ...EMPTY,
      ...item,
      publishAt: toDateTimeLocalValue(item.publishAt),
      submittedForReview: Boolean(item.submittedForReview),
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama pelanggan wajib diisi.';
    if (!form.quote.trim() || form.quote.trim().length < 20) {
      nextErrors.quote = 'Kutipan minimal 20 karakter.';
    }
    if (form.status === 'scheduled' && !form.publishAt) {
      nextErrors.publishAt = 'Tanggal jadwal publikasi wajib diisi.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    try {
      await service.upsertTestimonial({
        ...form,
        id: editing?.id,
        name: form.name.trim(),
        role: form.role.trim() || 'Pelanggan',
        location: form.location.trim(),
        product: form.product.trim(),
        quote: form.quote.trim(),
        publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
        submittedForReview: Boolean(form.submittedForReview),
      });
      toast(editing ? 'Testimoni berhasil diperbarui.' : 'Testimoni baru berhasil ditambahkan.');
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan testimoni.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteTestimonial(deleting.id);
      toast(`Testimoni dari ${deleting.name} telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus testimoni.', 'error');
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Konten website"
        title="Testimoni Pelanggan"
        description="Kelola cerita dan pengalaman pelanggan yang tampil di beranda. Testimoni berstatus draf tidak ditampilkan di situs publik."
        actions={
          <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
            <Plus size={17} aria-hidden="true" />
            Tambah testimoni
          </button>
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="testimonial-search">
              Cari testimoni
            </label>
            <input
              id="testimonial-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, produk, atau kutipan…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>

          <div className="admin-toolbar__right">
            <div className="segmented" role="group" aria-label="Filter status">
              {[
                { value: 'all', label: 'Semua' },
                { value: 'published', label: 'Tayang' },
                { value: 'draft', label: 'Draf' },
                { value: 'scheduled', label: 'Terjadwal' },
                { value: 'archived', label: 'Arsip' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={statusFilter === option.value ? 'is-active' : ''}
                  onClick={() => setStatusFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pelanggan</th>
                  <th>Kutipan</th>
                  <th>Rating</th>
                  <th>Produk</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-person">
                        <Avatar name={item.name} tone={item.tone} size="sm" />
                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            {item.role}
                            {item.location ? ` · ${item.location}` : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="table-quote">{item.quote}</p>
                    </td>
                    <td>
                      <RatingStars rating={item.rating} size={13} />
                    </td>
                    <td>
                      <span className="table-muted">{item.product || '—'}</span>
                    </td>
                    <td>
                      <StatusPill status={item.status} submittedForReview={item.submittedForReview} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(item)} aria-label={`Sunting testimoni ${item.name}`}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setDeleting(item)} aria-label={`Hapus testimoni ${item.name}`}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Quote}
            title="Belum ada testimoni yang cocok"
            description="Ubah kata kunci pencarian atau tambahkan testimoni baru dari pelanggan Anda."
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={15} aria-hidden="true" />
                Tambah testimoni
              </button>
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        eyebrow="Testimoni"
        title={editing ? 'Sunting testimoni' : 'Tambah testimoni'}
        description="Cerita pelanggan yang autentik membantu calon pembeli merasa lebih yakin."
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={closeDrawer}>
              Batal
            </button>
            <button type="submit" form="testimonial-form" className="btn btn--primary btn--md">
              {editing ? 'Simpan perubahan' : 'Tambahkan testimoni'}
            </button>
          </>
        }
      >
        <form id="testimonial-form" className="form-grid" onSubmit={handleSubmit} noValidate>
          <Field label="Nama pelanggan" htmlFor="testimonial-name" required error={errors.name}>
            <input id="testimonial-name" type="text" value={form.name} onChange={set('name')} placeholder="Contoh: Budi Santoso" />
          </Field>
          <Field label="Peran / profesi" htmlFor="testimonial-role">
            <input id="testimonial-role" type="text" value={form.role} onChange={set('role')} placeholder="Pemilik Rumah" />
          </Field>
          <Field label="Kota" htmlFor="testimonial-location">
            <input id="testimonial-location" type="text" value={form.location} onChange={set('location')} placeholder="Jakarta Selatan" />
          </Field>
          <Field label="Produk yang digunakan" htmlFor="testimonial-product">
            <input id="testimonial-product" type="text" value={form.product} onChange={set('product')} placeholder="Handal Prime 151" />
          </Field>
          <Field label="Kutipan" htmlFor="testimonial-quote" required error={errors.quote} full hint="Tulis dengan gaya bahasa pelanggan agar terasa autentik.">
            <textarea id="testimonial-quote" rows="4" value={form.quote} onChange={set('quote')} placeholder="Pengalaman menggunakan produk dan layanan AHI…" />
          </Field>
          <Field label="Rating" htmlFor="testimonial-rating">
            <select id="testimonial-rating" value={form.rating} onChange={set('rating')}>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} bintang
                </option>
              ))}
            </select>
          </Field>
          <Field label="Warna avatar" htmlFor="testimonial-tone">
            <select id="testimonial-tone" value={form.tone} onChange={set('tone')}>
              {TONES.map((tone) => (
                <option key={tone.value} value={tone.value}>
                  {tone.label}
                </option>
              ))}
            </select>
          </Field>
          <StatusFields
            idPrefix="testimonial"
            status={form.status}
            publishAt={form.publishAt}
            submittedForReview={form.submittedForReview}
            canPublish
            error={errors.publishAt}
            onStatusChange={(value) => setForm((current) => ({ ...current, status: value }))}
            onPublishAtChange={(value) => setForm((current) => ({ ...current, publishAt: value }))}
            onSubmittedChange={(value) =>
              setForm((current) => ({ ...current, submittedForReview: value }))
            }
          />
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus testimoni ini?"
        message={deleting ? `Testimoni dari "${deleting.name}" akan dihapus permanen dari situs.` : ''}
        confirmLabel="Hapus testimoni"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
