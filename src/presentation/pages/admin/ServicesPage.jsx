import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Wrench, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import StatusPill from '../../components/admin/StatusPill.jsx';
import StatusFields from '../../components/admin/StatusFields.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { SERVICE_ICON_OPTIONS, toDateTimeLocalValue } from '../../../domain/content.js';
import { serviceIconMap } from '../../utils/icons.js';

const EMPTY = {
  icon: 'sparkles',
  title: '',
  summary: '',
  details: '',
  features: '',
  status: 'published',
  publishAt: '',
  submittedForReview: false,
};

export default function ServicesPage() {
  usePageTitle('Layanan CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const { services } = state;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return services.filter((item) => {
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const haystack = `${item.title} ${item.summary} ${item.details}`.toLowerCase();
      return matchStatus && (!needle || haystack.includes(needle));
    });
  }, [services, query, statusFilter]);

  const set = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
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
      icon: item.icon ?? 'sparkles',
      title: item.title ?? '',
      summary: item.summary ?? '',
      details: item.details ?? '',
      features: (item.features ?? []).join('\n'),
      status: item.status ?? 'published',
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
    if (!form.title.trim()) nextErrors.title = 'Nama layanan wajib diisi.';
    if (!form.summary.trim()) nextErrors.summary = 'Ringkasan layanan wajib diisi.';
    if (form.status === 'scheduled' && !form.publishAt) {
      nextErrors.publishAt = 'Tanggal jadwal publikasi wajib diisi.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    try {
      await service.upsertService({
        ...form,
        id: editing?.id,
        title: form.title.trim(),
        summary: form.summary.trim(),
        details: form.details.trim(),
        publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
        submittedForReview: Boolean(form.submittedForReview),
        features: form.features
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      toast(editing ? `Layanan "${form.title.trim()}" berhasil diperbarui.` : `Layanan "${form.title.trim()}" berhasil ditambahkan.`);
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan layanan.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteService(deleting.id);
      toast(`Layanan "${deleting.title}" telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus layanan.', 'error');
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Layanan & jurnal"
        title="Layanan"
        description="Kelola layanan end-to-end yang tampil di beranda (tiga layanan pertama) dan halaman Layanan."
        actions={
          <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
            <Plus size={17} aria-hidden="true" />
            Tambah layanan
          </button>
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="service-search">
              Cari layanan
            </label>
            <input
              id="service-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama atau ringkasan layanan…"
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
                  <th>Layanan</th>
                  <th>Keunggulan</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, index) => {
                  const Icon = serviceIconMap[item.icon] ?? serviceIconMap.sparkles;
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="table-service">
                          <span className="table-service__icon">
                            <Icon size={20} aria-hidden="true" />
                          </span>
                          <div>
                            <strong>
                              <span className="table-index">{String(index + 1).padStart(2, '0')}</span>
                              {item.title}
                            </strong>
                            <span>{item.summary}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="table-muted">{(item.features ?? []).length} poin</span>
                      </td>
                      <td>
                        <StatusPill status={item.status} submittedForReview={item.submittedForReview} />
                      </td>
                      <td>
                        <div className="table-actions">
                          <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(item)} aria-label={`Sunting layanan ${item.title}`}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setDeleting(item)} aria-label={`Hapus layanan ${item.title}`}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Wrench}
            title="Layanan tidak ditemukan"
            description="Ubah filter status atau tambahkan layanan baru untuk ditampilkan di situs."
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={15} aria-hidden="true" />
                Tambah layanan
              </button>
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        eyebrow="Layanan"
        title={editing ? 'Sunting layanan' : 'Tambah layanan'}
        description="Tiga layanan pertama berstatus tayang akan tampil pada section layanan di beranda."
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={closeDrawer}>
              Batal
            </button>
            <button type="submit" form="service-form" className="btn btn--primary btn--md">
              {editing ? 'Simpan perubahan' : 'Tambahkan layanan'}
            </button>
          </>
        }
      >
        <form id="service-form" className="form-grid" onSubmit={handleSubmit} noValidate>
          <Field label="Ikon layanan" htmlFor="service-icon">
            <select id="service-icon" value={form.icon} onChange={set('icon')}>
              <option value="sparkles">Sparkles (umum)</option>
              {SERVICE_ICON_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <StatusFields
            idPrefix="service"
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
          <Field label="Nama layanan" htmlFor="service-title" required error={errors.title} full>
            <input id="service-title" type="text" value={form.title} onChange={set('title')} placeholder="Contoh: Instalasi Profesional" />
          </Field>
          <Field label="Ringkasan" htmlFor="service-summary" required error={errors.summary} full hint="Tampil di kartu layanan beranda.">
            <textarea id="service-summary" rows="3" value={form.summary} onChange={set('summary')} />
          </Field>
          <Field label="Detail layanan" htmlFor="service-details" full hint="Tampil di halaman Layanan dengan teks lebih lengkap.">
            <textarea id="service-details" rows="4" value={form.details} onChange={set('details')} />
          </Field>
          <Field label="Poin keunggulan" htmlFor="service-features" full hint="Satu poin per baris. Tampil sebagai daftar centang.">
            <textarea
              id="service-features"
              rows="4"
              value={form.features}
              onChange={set('features')}
              placeholder={'Survei lokasi gratis\nInstalasi sesuai standar keselamatan\nUji fungsi & serah terima'}
            />
          </Field>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus layanan ini?"
        message={deleting ? `Layanan "${deleting.title}" akan dihapus dari beranda dan halaman Layanan.` : ''}
        confirmLabel="Hapus layanan"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
