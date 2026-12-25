import { assetUrl } from '../../utils/assetUrl.js';
import { useMemo, useState } from 'react';
import { LayoutGrid, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Drawer from '../../components/admin/Drawer.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import Field from '../../components/admin/Field.jsx';
import Toggle from '../../components/admin/Toggle.jsx';
import ImagePicker from '../../components/admin/ImagePicker.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';

const TONE_OPTIONS = [
  { value: 'sun', label: 'Biru Langit (cerah)' },
  { value: 'aqua', label: 'Biru Primer (laut)' },
  { value: 'sage', label: 'Sian (biru kehijauan)' },
  { value: 'sky', label: 'Indigo (biru tua)' },
  { value: 'stone', label: 'Abu Kebiruan (netral)' },
  { value: 'clay', label: 'Magenta (aksen)' },
  { value: 'rose', label: 'Merah Muda (magenta lembut)' },
];

const EMPTY = {
  name: '',
  tagline: '',
  description: '',
  image: '',
  tone: 'sun',
  featured: true,
};

export default function CategoriesPage() {
  usePageTitle('Kategori CMS');
  const { state, service } = useContent();
  const { toast } = useToast();
  const { categories, products } = state;

  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleting, setDeleting] = useState(null);

  const countFor = (slug) => products.filter((product) => product.categorySlug === slug).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return categories;
    return categories.filter((category) =>
      `${category.name} ${category.tagline} ${category.description}`.toLowerCase().includes(needle),
    );
  }, [categories, query]);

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

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name ?? '',
      tagline: category.tagline ?? '',
      description: category.description ?? '',
      image: category.image ?? '',
      tone: category.tone ?? 'sun',
      featured: category.featured !== false,
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nama kategori wajib diisi.';
    if (!form.image.trim()) nextErrors.image = 'Gambar kategori wajib dipilih.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    try {
      await service.upsertCategory({
        ...form,
        id: editing?.id,
        slug: editing?.slug,
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
      });
      toast(editing ? `Kategori "${form.name.trim()}" berhasil diperbarui.` : `Kategori "${form.name.trim()}" berhasil ditambahkan.`);
      setDrawerOpen(false);
    } catch (error) {
      toast(error.message || 'Gagal menyimpan kategori.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await service.deleteCategory(deleting.id);
      toast(`Kategori "${deleting.name}" telah dihapus.`);
      setDeleting(null);
    } catch (error) {
      toast(error.message || 'Gagal menghapus kategori.', 'error');
    }
  };

  const deletingCount = deleting ? countFor(deleting.slug) : 0;

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Katalog"
        title="Kategori Produk"
        description="Atur kategori yang tampil di beranda (bento solusi) dan filter katalog produk."
        actions={
          <button type="button" className="btn btn--primary btn--md" onClick={openCreate}>
            <Plus size={17} aria-hidden="true" />
            Tambah kategori
          </button>
        }
      />

      <div className="panel">
        <div className="admin-toolbar">
          <div className="search-field search-field--sm">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="category-search">
              Cari kategori
            </label>
            <input
              id="category-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama atau tagline kategori…"
            />
            {query ? (
              <button type="button" className="search-field__clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                <X size={15} />
              </button>
            ) : null}
          </div>
          <p className="admin-toolbar__count">
            <strong>{filtered.length}</strong> dari {categories.length} kategori
          </p>
        </div>

        {filtered.length ? (
          <div className="category-admin-grid">
            {filtered.map((category) => (
              <article key={category.id} className={`category-admin-card tone-${category.tone}`}>
                <div className="category-admin-card__media">
                  <img src={assetUrl(category.image)} alt="" loading="lazy" />
                  {category.featured !== false ? (
                    <span className="category-admin-card__flag">Tampil di beranda</span>
                  ) : (
                    <span className="category-admin-card__flag category-admin-card__flag--off">Tersembunyi</span>
                  )}
                </div>
                <div className="category-admin-card__body">
                  <div className="category-admin-card__title">
                    <h3>{category.name}</h3>
                    <span>{countFor(category.slug)} produk</span>
                  </div>
                  <p className="category-admin-card__tagline">{category.tagline || 'Belum ada tagline.'}</p>
                  <p className="category-admin-card__desc">{category.description}</p>
                  <div className="category-admin-card__foot">
                    <code>/{category.slug}</code>
                    <div className="table-actions">
                      <button type="button" className="icon-btn icon-btn--sm" onClick={() => openEdit(category)} aria-label={`Sunting kategori ${category.name}`}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className="icon-btn icon-btn--sm icon-btn--danger" onClick={() => setDeleting(category)} aria-label={`Hapus kategori ${category.name}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={LayoutGrid}
            title="Kategori tidak ditemukan"
            description="Coba kata kunci lain atau tambahkan kategori baru untuk melengkapi katalog."
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={15} aria-hidden="true" />
                Tambah kategori
              </button>
            }
          />
        )}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        eyebrow="Katalog"
        title={editing ? 'Sunting kategori' : 'Tambah kategori'}
        description="Kategori yang tampil di beranda muncul sebagai kartu bento di bagian solusi lengkap."
        footer={
          <>
            <button type="button" className="btn btn--ghost-dark btn--md" onClick={closeDrawer}>
              Batal
            </button>
            <button type="submit" form="category-form" className="btn btn--primary btn--md">
              {editing ? 'Simpan perubahan' : 'Tambahkan kategori'}
            </button>
          </>
        }
      >
        <form id="category-form" className="form-grid" onSubmit={handleSubmit} noValidate>
          <Field label="Nama kategori" htmlFor="category-name" required error={errors.name} full>
            <input id="category-name" type="text" value={form.name} onChange={set('name')} placeholder="Contoh: Solar Water Heater" />
          </Field>
          <Field label="Tagline" htmlFor="category-tagline" full hint="Satu kalimat pendek yang tampil di kartu kategori beranda.">
            <input id="category-tagline" type="text" value={form.tagline} onChange={set('tagline')} placeholder="Manfaatkan energi matahari sepanjang tahun." />
          </Field>
          <Field label="Deskripsi kategori" htmlFor="category-description" full>
            <textarea id="category-description" rows="4" value={form.description} onChange={set('description')} />
          </Field>
          <ImagePicker
            id="category-image"
            label="Gambar kategori"
            value={form.image}
            onChange={(value) => {
              setForm((current) => ({ ...current, image: value }));
              if (errors.image) setErrors((current) => ({ ...current, image: undefined }));
            }}
            hint="Gunakan gambar produk berlatar transparan."
          />
          {errors.image ? <span className="form-field__error">{errors.image}</span> : null}
          <Field label="Warna kartu" htmlFor="category-tone" full>
            <select id="category-tone" value={form.tone} onChange={set('tone')}>
              {TONE_OPTIONS.map((tone) => (
                <option key={tone.value} value={tone.value}>
                  {tone.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="toggle-list" style={{ gridColumn: '1 / -1' }}>
            <Toggle
              id="category-featured"
              checked={form.featured}
              onChange={(checked) => setForm((current) => ({ ...current, featured: checked }))}
              label="Tampilkan di beranda"
              description="Kartu kategori muncul di bagian Solusi Lengkap pada halaman beranda."
            />
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus kategori ini?"
        message={
          deleting
            ? `Kategori "${deleting.name}" akan dihapus permanen.${deletingCount ? ` Kategori ini masih digunakan ${deletingCount} produk — penghapusan akan ditolak sampai produk dipindahkan ke kategori lain.` : ''}`
            : ''
        }
        confirmLabel="Hapus kategori"
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
