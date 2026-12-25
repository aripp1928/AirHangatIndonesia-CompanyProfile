import { assetUrl } from '../../utils/assetUrl.js';
import { useEffect, useMemo, useState } from 'react';
import { Package, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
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
import {
  excerptOf,
  parseFeatures,
  parseSpecs,
  serializeFeatures,
  serializeSpecs,
  slugify,
  toDateTimeLocalValue,
} from '../../../domain/content.js';

const EMPTY = {
  name: '',
  brand: '',
  categorySlug: '',
  price: '',
  oldPrice: '',
  badge: '',
  image: '',
  excerpt: '',
  description: '',
  specs: '',
  features: '',
  status: 'draft',
  publishAt: '',
  submittedForReview: false,
  featured: false,
  isNew: false,
};

function productToForm(product) {
  return {
    name: product.name ?? '',
    brand: product.brand ?? '',
    categorySlug: product.categorySlug ?? '',
    price: product.price ?? '',
    oldPrice: product.oldPrice ?? '',
    badge: product.badge ?? '',
    image: product.image ?? '',
    excerpt: product.excerpt ?? '',
    description: product.description ?? '',
    specs: serializeSpecs(product.specs),
    features: serializeFeatures(product.features),
    status: product.status ?? 'published',
    publishAt: toDateTimeLocalValue(product.publishAt),
    submittedForReview: Boolean(product.submittedForReview),
    featured: Boolean(product.featured),
    isNew: Boolean(product.isNew),
  };
}

export default function ProductsPage() {
  usePageTitle('Produk CMS');
  const { state, service } = useContent();
  const { can } = useAuth();
  const canPublish = can(P.PRODUCTS_PUBLISH);
  const { toast } = useToast();
  const { products, categories, brands } = state;

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = categoryFilter === 'all' || product.categorySlug === categoryFilter;
      const matchStatus = statusFilter === 'all' || product.status === statusFilter;
      const haystack = `${product.name} ${product.brand} ${product.category} ${product.badge} ${product.excerpt}`.toLowerCase();
      return matchCategory && matchStatus && (!needle || haystack.includes(needle));
    });
  }, [products, query, categoryFilter, statusFilter]);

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

  const setFlag = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY,
      brand: brands[0]?.name ?? '',
      categorySlug: categories[0]?.slug ?? '',
      status: canPublish ? 'published' : 'draft',
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm(productToForm(product));
    setErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama produk wajib diisi.';
    if (!form.brand) nextErrors.brand = 'Pilih merek produk.';
    if (!form.categorySlug) nextErrors.categorySlug = 'Pilih kategori produk.';
    if (!form.image.trim()) nextErrors.image = 'Gambar produk wajib dipilih.';
    if (!form.description.trim()) nextErrors.description = 'Deskripsi produk wajib diisi.';
    if (canPublish && form.status === 'scheduled' && !form.publishAt) {
      nextErrors.publishAt = 'Tanggal jadwal publikasi wajib diisi.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      toast('Lengkapi kolom yang ditandai terlebih dahulu.', 'error');
      return;
    }

    const category = categories.find((item) => item.slug === form.categorySlug);
    const brand = brands.find((item) => item.name === form.brand);
    const description = form.description.trim();

    try {
      await service.upsertProduct({
        id: editing?.id,
        slug: editing?.slug,
        name: form.name.trim(),
        brand: form.brand,
        brandSlug: brand?.slug ?? slugify(form.brand),
        category: category?.name ?? form.categorySlug,
        categorySlug: form.categorySlug,
        price: form.price.trim(),
        oldPrice: form.oldPrice.trim(),
        badge: form.badge.trim(),
        image: form.image.trim(),
        excerpt: form.excerpt.trim() || excerptOf(description, form.name.trim()),
        description,
        specs: parseSpecs(form.specs),
        features: parseFeatures(form.features),
        status: form.status,
        publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
        submittedForReview: Boolean(form.submittedForReview),
        featured: form.featured,
        isNew: form.isNew,
      });
      toast(editing ? `Produk "${form.name.trim()}" berhasil diperbarui.` : `Produk "${form.name.trim()}" berhasil ditambahkan.`);
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan produk.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteProduct(deleting.id);
      toast(`Produk "${deleting.name}" telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus produk.', 'error');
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
        eyebrow="Katalog"
        title="Produk"
        description="Kelola katalog produk yang tampil di situs publik — lengkap dengan harga, spesifikasi, label, dan status tayang."
        actions={
          can(P.PRODUCTS_CREATE) ? (
            <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
              <Plus size={17} aria-hidden="true" />
              Tambah produk
            </button>
          ) : null
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="admin-product-search">
              Cari produk
            </label>
            <input
              id="admin-product-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama produk, merek, label…"
            />
            {query ? (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
              >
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
                  <option key={category.id} value={category.slug}>
                    {category.name}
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
            Menampilkan <strong>{filtered.length}</strong> dari <strong>{products.length}</strong> produk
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
            <table className="data-table data-table--products">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Label</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="table-product">
                        <span className={`table-product__thumb tone-${product.categorySlug === 'solar-water-heater' ? 'sun' : 'stone'}`}>
                          <img src={assetUrl(product.image)} alt="" loading="lazy" />
                        </span>
                        <div>
                          <strong>{product.name}</strong>
                          <span>
                            {product.brand} · /{product.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="table-muted">{product.category}</span>
                    </td>
                    <td>
                      <div className="table-price">
                        <strong>{product.price || '—'}</strong>
                        {product.oldPrice ? <del>{product.oldPrice}</del> : null}
                      </div>
                    </td>
                    <td>
                      <div className="table-tags">
                        {product.badge ? <span className="mini-tag mini-tag--accent">{product.badge}</span> : null}
                        {product.featured ? <span className="mini-tag">Unggulan</span> : null}
                        {product.isNew ? <span className="mini-tag mini-tag--new">Baru</span> : null}
                        {!product.badge && !product.featured && !product.isNew ? (
                          <span className="table-muted">—</span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <StatusPill status={product.status} submittedForReview={product.submittedForReview} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => openEdit(product)}
                          aria-label={`Sunting ${product.name}`}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm icon-btn--danger"
                          onClick={() => setDeleting(product)}
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
              itemLabel="produk"
            />
          </>
        ) : (
          <EmptyState
            icon={Package}
            title="Produk tidak ditemukan"
            description="Coba ubah filter atau kata kunci pencarian. Anda juga dapat menambahkan produk baru ke katalog."
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={15} aria-hidden="true" />
                Tambah produk
              </button>
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        eyebrow="Katalog produk"
        title={editing ? 'Sunting produk' : 'Tambah produk'}
        description="Perubahan langsung tercermin di halaman katalog dan detail produk pada situs publik."
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={closeDrawer}>
              Batal
            </button>
            <button type="submit" form="product-form" className="btn btn--primary btn--md">
              {editing ? 'Simpan perubahan' : 'Tambahkan produk'}
            </button>
          </>
        }
      >
        <form id="product-form" className="drawer-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="form-section">
            <legend>Informasi dasar</legend>
            <div className="form-grid">
              <Field label="Nama produk" htmlFor="product-name" required error={errors.name} full>
                <input
                  id="product-name"
                  type="text"
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Contoh: Elterra 10 GCB"
                />
              </Field>
              <Field label="Merek" htmlFor="product-brand" required error={errors.brand}>
                <select id="product-brand" value={form.brand} onChange={set('brand')}>
                  <option value="">Pilih merek…</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.name}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Kategori" htmlFor="product-category" required error={errors.categorySlug}>
                <select id="product-category" value={form.categorySlug} onChange={set('categorySlug')}>
                  <option value="">Pilih kategori…</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Harga" htmlFor="product-price" hint="Tulis lengkap, misalnya Rp2.150.000.">
                <input id="product-price" type="text" value={form.price} onChange={set('price')} placeholder="Rp2.150.000" />
              </Field>
              <Field label="Harga sebelum diskon" htmlFor="product-old-price" hint="Opsional. Ditampilkan dicoret.">
                <input id="product-old-price" type="text" value={form.oldPrice} onChange={set('oldPrice')} placeholder="Rp2.399.000" />
              </Field>
              <Field label="Label / badge" htmlFor="product-badge" hint="Contoh: Terlaris, Baru, Premium.">
                <input id="product-badge" type="text" value={form.badge} onChange={set('badge')} placeholder="Terlaris" />
              </Field>
              <StatusFields
                idPrefix="product"
                status={form.status}
                publishAt={form.publishAt}
                submittedForReview={form.submittedForReview}
                canPublish={canPublish}
                error={errors.publishAt}
                onStatusChange={(value) => setForm((current) => ({ ...current, status: value }))}
                onPublishAtChange={(value) => setForm((current) => ({ ...current, publishAt: value }))}
                onSubmittedChange={(value) =>
                  setForm((current) => ({ ...current, submittedForReview: value }))
                }
              />
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Gambar produk</legend>
            <div className="form-grid">
              <ImagePicker
                id="product-image"
                label="Gambar produk"
                value={form.image}
                onChange={(value) => {
                  setForm((current) => ({ ...current, image: value }));
                  if (errors.image) setErrors((current) => ({ ...current, image: undefined }));
                }}
                hint="Gunakan gambar berlatar transparan agar tampil rapi di kartu produk."
              />
              {errors.image ? <span className="form-field__error">{errors.image}</span> : null}
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Deskripsi</legend>
            <div className="form-grid">
              <Field label="Ringkasan singkat" htmlFor="product-excerpt" full hint="Tampil di kartu produk dan ringkasan kategori. Biarkan kosong untuk dibuat otomatis.">
                <textarea id="product-excerpt" rows="2" value={form.excerpt} onChange={set('excerpt')} />
              </Field>
              <Field label="Deskripsi lengkap" htmlFor="product-description" required error={errors.description} full hint="Pisahkan paragraf dengan satu baris kosong.">
                <textarea id="product-description" rows="6" value={form.description} onChange={set('description')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Spesifikasi & keunggulan</legend>
            <div className="form-grid">
              <Field
                label="Spesifikasi teknis"
                htmlFor="product-specs"
                full
                hint="Satu baris satu spesifikasi dengan format Label: Nilai. Contoh — Kapasitas: 10 liter"
              >
                <textarea
                  id="product-specs"
                  rows="6"
                  value={form.specs}
                  onChange={set('specs')}
                  placeholder={'Kapasitas: 10 liter\nDaya: 350 watt\nGaransi: 5 tahun'}
                />
              </Field>
              <Field
                label="Keunggulan utama"
                htmlFor="product-features"
                full
                hint="Satu baris satu keunggulan dengan format Judul | Deskripsi."
              >
                <textarea
                  id="product-features"
                  rows="5"
                  value={form.features}
                  onChange={set('features')}
                  placeholder={'Pemanas Cepat | Air hangat dalam hitungan menit.\nInsulasi Rapat | Suhu bertahan lebih lama.'}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Penempatan</legend>
            <div className="toggle-list">
              <Toggle
                id="product-featured"
                checked={form.featured}
                onChange={(value) => setFlag('featured', value)}
                label="Tampilkan di tab Terlaris"
                description="Produk unggulan muncul di beranda bagian koleksi pilihan."
              />
              <Toggle
                id="product-new"
                checked={form.isNew}
                onChange={(value) => setFlag('isNew', value)}
                label="Tandai sebagai produk terbaru"
                description="Produk muncul di tab Terbaru pada beranda."
              />
            </div>
          </fieldset>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus produk ini?"
        message={deleting ? `Produk "${deleting.name}" akan dihapus permanen dari katalog dan halaman detailnya tidak dapat diakses lagi.` : ''}
        confirmLabel="Hapus produk"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
