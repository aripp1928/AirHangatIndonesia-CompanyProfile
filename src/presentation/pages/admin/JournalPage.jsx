import { assetUrl } from '../../utils/assetUrl.js';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Newspaper, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import Toggle from '../../components/admin/Toggle.jsx';
import StatusPill from '../../components/admin/StatusPill.jsx';
import ImagePicker from '../../components/admin/ImagePicker.jsx';
import StatusFields from '../../components/admin/StatusFields.jsx';
import AdminPagination from '../../components/admin/AdminPagination.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import usePagination from '../../hooks/usePagination.js';
import { PERMISSIONS as P } from '../../../domain/rbac.js';
import { excerptOf, isContentVisible, toDateTimeLocalValue } from '../../../domain/content.js';
import { formatDate, todayISO } from '../../utils/format.js';

const EMPTY = {
  title: '',
  category: 'Tips & Panduan',
  author: 'Tim AHI',
  date: '',
  readTime: '4 menit',
  image: '',
  excerpt: '',
  content: '',
  status: 'draft',
  publishAt: '',
  submittedForReview: true,
  featured: false,
};

export default function JournalPage() {
  usePageTitle('Jurnal CMS');
  const { state, service } = useContent();
  const { user, can } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const canPublish = can(P.ARTICLES_PUBLISH);
  const isEditor = user?.role === 'editor';

  // Editors only ever see their own articles; Admin/Super Admin see everything.
  const articles = useMemo(
    () =>
      isEditor
        ? (state.articles ?? []).filter((article) => article.createdBy === user.id)
        : (state.articles ?? []),
    [state.articles, isEditor, user],
  );

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const categories = useMemo(
    () => Array.from(new Set(articles.map((article) => article.category).filter(Boolean))),
    [articles],
  );
  const knownCategories = useMemo(
    () => Array.from(new Set([...categories, 'Tips & Panduan', 'Energi Surya', 'Perawatan', 'Perusahaan', 'Proyek', 'Solusi Bisnis'])),
    [categories],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles
      .filter((article) => {
        const matchCategory = categoryFilter === 'all' || article.category === categoryFilter;
        const matchStatus = statusFilter === 'all' || article.status === statusFilter;
        const haystack = `${article.title} ${article.category} ${article.author} ${article.excerpt}`.toLowerCase();
        return matchCategory && matchStatus && (!needle || haystack.includes(needle));
      })
      .slice()
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [articles, query, categoryFilter, statusFilter]);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems,
    pageItems,
    resetPage,
  } = usePagination(filtered, 8);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, categoryFilter, statusFilter]);

  const set = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY,
      date: todayISO(),
      status: canPublish ? 'published' : 'draft',
      submittedForReview: !canPublish,
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (article) => {
    setEditing(article);
    setForm({
      title: article.title ?? '',
      category: article.category ?? '',
      author: article.author ?? 'Tim AHI',
      date: article.date ?? '',
      readTime: article.readTime ?? '4 menit',
      image: article.image ?? '',
      excerpt: article.excerpt ?? '',
      content: article.content ?? '',
      status: article.status ?? 'published',
      publishAt: toDateTimeLocalValue(article.publishAt),
      submittedForReview: Boolean(article.submittedForReview),
      featured: Boolean(article.featured),
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Judul artikel wajib diisi.';
    if (!form.category.trim()) nextErrors.category = 'Kategori artikel wajib diisi.';
    if (!form.image.trim()) nextErrors.image = 'Gambar utama artikel wajib dipilih.';
    if (!form.content.trim() || form.content.trim().length < 80) {
      nextErrors.content = 'Isi artikel minimal 80 karakter agar layak dibaca.';
    }
    if (canPublish && form.status === 'scheduled' && !form.publishAt) {
      nextErrors.publishAt = 'Tanggal jadwal publikasi wajib diisi.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      toast('Lengkapi kolom yang ditandai terlebih dahulu.', 'error');
      return;
    }
    try {
      const content = form.content.trim();
      const saved = await service.upsertArticle({
        ...form,
        id: editing?.id,
        slug: editing?.slug,
        title: form.title.trim(),
        category: form.category.trim(),
        author: form.author.trim() || 'Tim AHI',
        date: form.date || todayISO(),
        readTime: form.readTime.trim() || '4 menit',
        excerpt: form.excerpt.trim() || excerptOf(content, form.title.trim()),
        content,
        publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
        submittedForReview: Boolean(form.submittedForReview),
      });
      toast(
        saved.status === 'draft' && saved.submittedForReview
          ? `Artikel "${saved.title}" disimpan sebagai draf dan diajukan untuk ditinjau Admin.`
          : editing
            ? `Artikel "${saved.title}" berhasil diperbarui.`
            : `Artikel "${saved.title}" berhasil disimpan.`,
      );
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan artikel.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteArticle(deleting.id);
      toast(`Artikel "${deleting.title}" telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus artikel.', 'error');
    }
  };

  const hasFilter = Boolean(query.trim()) || categoryFilter !== 'all' || statusFilter !== 'all';
  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Layanan & jurnal"
        title="Jurnal & Artikel"
        description={
          isEditor
            ? 'Artikel milik Anda. Simpan sebagai draf dan ajukan — Admin yang menerbitkan ke situs publik.'
            : 'Tulis, sunting, dan kelola artikel jurnal. Status Terjadwal tampil otomatis setelah tanggal publikasi.'
        }
        actions={
          can(P.ARTICLES_CREATE) ? (
            <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
              <Plus size={17} aria-hidden="true" />
              Tulis artikel
            </button>
          ) : null
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="article-search">
              Cari artikel
            </label>
            <input
              id="article-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul, kategori, atau penulis…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>

          <div className="admin-toolbar__right">
            <label className="select-field select-field--sm">
              <span className="sr-only">Filter kategori</span>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="all">Semua kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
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

        <div className="table-summary">
          <p>
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{articles.length}</strong> artikel
          </p>
          {hasFilter ? (
            <button type="button" className="catalog-reset" onClick={resetFilters}>
              <X size={13} aria-hidden="true" />
              Hapus filter
            </button>
          ) : null}
        </div>

        {filtered.length ? (
          <>
            <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Artikel</th>
                  <th>Kategori</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((article) => {
                  const canEdit =
                    can(P.ARTICLES_EDIT) &&
                    (!isEditor || (article.createdBy === user.id && !isContentVisible(article)));
                  const canDelete =
                    can(P.ARTICLES_DELETE) && (!isEditor || article.createdBy === user.id);
                  return (
                    <tr key={article.id}>
                      <td>
                        <div className="table-article">
                          <span className="table-article__thumb">
                            <img src={assetUrl(article.image)} alt="" loading="lazy" />
                          </span>
                          <div>
                            <strong>{article.title}</strong>
                            <span>
                              {article.author} · {article.readTime}
                              {article.featured ? ' · Unggulan' : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="mini-tag">{article.category}</span>
                      </td>
                      <td>
                        <span className="table-muted">{formatDate(article.date, { short: true })}</span>
                      </td>
                      <td>
                        <StatusPill
                          status={article.status}
                          submittedForReview={article.submittedForReview}
                        />
                      </td>
                      <td>
                        {canEdit || canDelete ? (
                          <div className="table-actions">
                            {canEdit ? (
                              <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(article)} aria-label={`Sunting artikel ${article.title}`}>
                                <Pencil size={15} />
                              </button>
                            ) : null}
                            {canDelete ? (
                              <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setDeleting(article)} aria-label={`Hapus artikel ${article.title}`}>
                                <Trash2 size={15} />
                              </button>
                            ) : null}
                          </div>
                        ) : (
                          <span className="table-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
            <AdminPagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              itemLabel="artikel"
            />
          </>
        ) : (
          <EmptyState
            icon={Newspaper}
            title="Artikel tidak ditemukan"
            description="Coba ubah filter atau kata kunci pencarian, atau tulis artikel baru untuk jurnal."
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={15} aria-hidden="true" />
                Tulis artikel
              </button>
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        eyebrow="Jurnal"
        title={editing ? 'Sunting artikel' : 'Tulis artikel baru'}
        description={
          canPublish
            ? 'Artikel berstatus tayang langsung muncul di halaman Jurnal. Terjadwal tampil otomatis pada tanggalnya.'
            : 'Simpan artikel sebagai draf dan ajukan untuk ditinjau — Admin yang menerbitkannya.'
        }
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={closeDrawer}>
              Batal
            </button>
            <button type="submit" form="article-form" className="btn btn--primary btn--md">
              {editing ? 'Simpan perubahan' : canPublish ? 'Terbitkan artikel' : 'Simpan & ajukan'}
            </button>
          </>
        }
      >
        <form id="article-form" className="drawer-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="form-section">
            <legend>Informasi artikel</legend>
            <div className="form-grid">
              <Field label="Judul artikel" htmlFor="article-title" required error={errors.title} full>
                <input id="article-title" type="text" value={form.title} onChange={set('title')} placeholder="Contoh: Panduan Memilih Water Heater untuk Rumah Modern" />
              </Field>
              <Field label="Kategori" htmlFor="article-category" required error={errors.category} hint="Pilih yang ada atau ketik kategori baru.">
                <input id="article-category" type="text" list="article-category-list" value={form.category} onChange={set('category')} />
                <datalist id="article-category-list">
                  {knownCategories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </Field>
              <Field label="Penulis" htmlFor="article-author">
                <input id="article-author" type="text" value={form.author} onChange={set('author')} placeholder="Tim AHI" />
              </Field>
              <Field label="Tanggal terbit" htmlFor="article-date">
                <input id="article-date" type="date" value={form.date} onChange={set('date')} />
              </Field>
              <Field label="Estimasi waktu baca" htmlFor="article-readtime" hint="Contoh: 4 menit.">
                <input id="article-readtime" type="text" value={form.readTime} onChange={set('readTime')} />
              </Field>
              <StatusFields
                idPrefix="article"
                status={form.status}
                publishAt={form.publishAt}
                submittedForReview={form.submittedForReview}
                canPublish={canPublish}
                error={errors.publishAt}
                onStatusChange={(value) =>
                  setForm((current) => ({ ...current, status: value, submittedForReview: current.submittedForReview }))
                }
                onPublishAtChange={(value) =>
                  setForm((current) => ({ ...current, publishAt: value }))
                }
                onSubmittedChange={(value) =>
                  setForm((current) => ({ ...current, submittedForReview: value }))
                }
              />
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Gambar utama</legend>
            <div className="form-grid">
              <ImagePicker
                id="article-image"
                label="Gambar utama artikel"
                value={form.image}
                aspect="wide"
                onChange={(value) => {
                  setForm((current) => ({ ...current, image: value }));
                  if (errors.image) setErrors((current) => ({ ...current, image: undefined }));
                }}
              />
              {errors.image ? <span className="form-field__error">{errors.image}</span> : null}
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Isi artikel</legend>
            <div className="form-grid">
              <Field label="Ringkasan" htmlFor="article-excerpt" full hint="Tampil di kartu artikel. Biarkan kosong untuk dibuat otomatis dari isi artikel.">
                <textarea id="article-excerpt" rows="2" value={form.excerpt} onChange={set('excerpt')} />
              </Field>
              <Field label="Isi artikel" htmlFor="article-content" required error={errors.content} full hint="Pisahkan antar paragraf dengan satu baris kosong (Enter dua kali).">
                <textarea id="article-content" rows="12" value={form.content} onChange={set('content')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Penempatan</legend>
            <div className="toggle-list">
              <Toggle
                id="article-featured"
                checked={form.featured}
                onChange={(value) => setForm((current) => ({ ...current, featured: value }))}
                label="Jadikan artikel unggulan"
                description="Artikel unggulan berstatus tayang tampil paling atas di halaman Jurnal."
              />
            </div>
          </fieldset>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus artikel ini?"
        message={deleting ? `Artikel "${deleting.title}" akan dihapus permanen dan tautannya tidak dapat diakses lagi.` : ''}
        confirmLabel="Hapus artikel"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
