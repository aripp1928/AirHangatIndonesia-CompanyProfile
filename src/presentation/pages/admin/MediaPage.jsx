import { assetUrl } from '../../utils/assetUrl.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  ImageOff,
  Images,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import usePagination from '../../hooks/usePagination.js';
import { formatDate } from '../../utils/format.js';

const SOURCE_LABELS = {
  library: 'Pustaka',
  upload: 'Unggahan',
  url: 'URL eksternal',
};

const EMPTY = { name: '', url: '', alt: '', category: 'Umum', source: 'url' };

export default function MediaPage() {
  usePageTitle('Media Library');
  const { state, service } = useContent();
  const { user, can } = useAuth();
  const { toast } = useToast();
  const assets = useMemo(() => state.mediaAssets ?? [], [state.mediaAssets]);
  const fileRef = useRef(null);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(assets.map((asset) => asset.category).filter(Boolean))).sort(),
    [assets],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return assets.filter((asset) => {
      const matchCategory = categoryFilter === 'all' || asset.category === categoryFilter;
      const matchSource = sourceFilter === 'all' || asset.source === sourceFilter;
      const haystack = `${asset.name} ${asset.alt} ${asset.url} ${asset.category}`.toLowerCase();
      return matchCategory && matchSource && (!needle || haystack.includes(needle));
    });
  }, [assets, query, categoryFilter, sourceFilter]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pageItems,
    resetPage,
  } = usePagination(filtered, 12);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categoryFilter, sourceFilter]);

  const canManageAsset = (asset) => {
    if (!can('media.edit')) return false;
    if (user?.role === 'editor') return asset.uploadedBy === user.id;
    return true;
  };
  const canDeleteAsset = (asset) => canManageAsset(asset) && can('media.delete');

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (asset) => {
    setEditing(asset);
    setForm({
      name: asset.name ?? '',
      url: asset.url ?? '',
      alt: asset.alt ?? '',
      category: asset.category ?? 'Umum',
      source: asset.source ?? 'url',
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      await service.uploadMedia(file, {
        name: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Gambar unggahan',
        alt: '',
        category: 'Unggahan',
      });
      toast(`Gambar "${file.name}" berhasil masuk ke media library.`);
    } catch (error) {
      toast(error.message || 'Gagal mengunggah gambar.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama media wajib diisi.';
    if (!form.url.trim()) nextErrors.url = 'URL media wajib diisi.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      await service.upsertMedia({
        ...form,
        id: editing?.id,
        name: form.name.trim(),
        url: form.url.trim(),
        alt: form.alt.trim(),
        category: form.category.trim() || 'Umum',
      });
      toast(editing ? 'Media berhasil diperbarui.' : 'Media berhasil ditambahkan ke library.');
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan media.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (asset) => {
    try {
      const resolved = asset.url.startsWith('data:')
        ? asset.url
        : new URL(assetUrl(asset.url), window.location.origin).href;
      await navigator.clipboard.writeText(resolved);
      toast('URL media disalin ke clipboard.');
    } catch {
      toast('URL media tidak dapat disalin otomatis.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteMedia(deleting.id);
      toast(`Media "${deleting.name}" telah dihapus dari library.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus media.', 'error');
    }
  };

  const hasFilter = Boolean(query.trim()) || categoryFilter !== 'all' || sourceFilter !== 'all';

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Media"
        title="Media Library"
        description="Kelola gambar pustaka, tautan eksternal, dan hasil unggahan. Aset di sini langsung tersedia pada pemilih gambar di seluruh editor konten."
        actions={
          <>
            {can('media.create') ? (
              <>
                <button
                  type="button"
                  className="btn btn--outline-dark btn--md"
                  onClick={() => fileRef.current?.click()}
                  disabled={busy}
                >
                  {busy ? <Upload size={16} className="spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
                  {busy ? 'Memproses…' : 'Unggah gambar'}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleUpload}
                  tabIndex={-1}
                  aria-label="Unggah gambar ke media library"
                />
                <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
                  <Link2 size={16} aria-hidden="true" />
                  Tambah via URL
                </button>
              </>
            ) : null}
          </>
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="media-search">Cari media</label>
            <input
              id="media-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, alt, atau URL media…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>
          <div className="admin-toolbar__right">
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter kategori media</span>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="all">Semua kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter sumber media</span>
              <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
                <option value="all">Semua sumber</option>
                <option value="library">Pustaka</option>
                <option value="upload">Unggahan</option>
                <option value="url">URL eksternal</option>
              </select>
            </label>
          </div>
        </div>

        <div className="table-summary">
          <p>
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{assets.length}</strong> aset
          </p>
          {hasFilter ? (
            <button
              type="button"
              className="catalog-reset"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setSourceFilter('all');
              }}
            >
              <X size={13} aria-hidden="true" />
              Hapus filter
            </button>
          ) : null}
        </div>

        {filtered.length ? (
          <>
            <div className="media-grid">
              {pageItems.map((asset) => (
                <article key={asset.id} className="media-card">
                  <div className="media-card__thumb">
                    {asset.url ? (
                      <img src={assetUrl(asset.url)} alt={asset.alt || asset.name} loading="lazy" />
                    ) : (
                      <ImageOff size={26} aria-hidden="true" />
                    )}
                    <span className={`media-card__source media-card__source--${asset.source ?? 'url'}`}>
                      {SOURCE_LABELS[asset.source] ?? 'Media'}
                    </span>
                  </div>
                  <div className="media-card__body">
                    <strong>{asset.name}</strong>
                    <span>{asset.category}</span>
                    <code title={asset.url}>{asset.url}</code>
                    <small>
                      {asset.uploadedByName ?? 'Tim AHI'} · {formatDate(asset.createdAt, { short: true })}
                    </small>
                    <div className="table-actions media-card__actions">
                      <button type="button" className="icon-btn icon-btn--sm" onClick={() => handleCopy(asset)} aria-label={`Salin URL ${asset.name}`} title="Salin URL">
                        <Copy size={15} />
                      </button>
                      {canManageAsset(asset) ? (
                        <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(asset)} aria-label={`Sunting ${asset.name}`} title="Sunting media">
                          <Pencil size={15} />
                        </button>
                      ) : null}
                      {canDeleteAsset(asset) ? (
                        <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setDeleting(asset)} aria-label={`Hapus ${asset.name}`} title="Hapus media">
                          <Trash2 size={15} />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <AdminPagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              itemLabel="aset"
            />
          </>
        ) : (
          <EmptyState
            icon={Images}
            title="Media tidak ditemukan"
            description="Coba ubah pencarian atau filter, atau tambahkan aset baru melalui unggahan dan URL."
            action={
              can('media.create') ? (
                <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                  <Plus size={15} aria-hidden="true" />
                  Tambah media
                </button>
              ) : null
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow="Media"
        title={editing ? 'Sunting media' : 'Tambah media via URL'}
        description="Gunakan path /images/…, tautan HTTPS, atau salin URL dari aset yang sudah ada."
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={() => setDrawerOpen(false)}>
              Batal
            </button>
            <button type="submit" form="media-form" className="btn btn--primary btn--md" disabled={busy}>
              {busy ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Tambahkan media'}
            </button>
          </>
        }
      >
        <form id="media-form" className="form-grid" onSubmit={handleSubmit} noValidate>
          <Field label="Nama media" htmlFor="media-name" required error={errors.name} full>
            <input id="media-name" type="text" value={form.name} onChange={setField('name')} placeholder="Contoh: Banner Instalasi Handal" />
          </Field>
          <Field label="URL gambar" htmlFor="media-url" required error={errors.url} full hint="Path lokal (/images/…) atau https://…">
            <input id="media-url" type="text" value={form.url} onChange={setField('url')} placeholder="/images/hero/hero-3.webp" />
          </Field>
          <Field label="Teks alternatif (alt)" htmlFor="media-alt" full hint="Membantu aksesibilitas dan SEO gambar.">
            <input id="media-alt" type="text" value={form.alt} onChange={setField('alt')} />
          </Field>
          <Field label="Kategori" htmlFor="media-category" full>
            <input
              id="media-category"
              type="text"
              list="media-category-list"
              value={form.category}
              onChange={setField('category')}
              placeholder="Produk, Proyek & Artikel, Logo Merek…"
            />
            <datalist id="media-category-list">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus media ini?"
        message={
          deleting
            ? `Aset "${deleting.name}" akan dihapus dari media library. Media hasil unggahan yang masih dipakai konten lain tidak dapat dihapus.`
            : ''
        }
        confirmLabel="Hapus media"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
