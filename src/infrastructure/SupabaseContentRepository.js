import { ContentRepository } from '../domain/ContentRepository.js';
import { THEMES } from '../domain/content.js';
import { defaultAbout, defaultHero, defaultSettings } from './seedDefaults.js';
import { friendlyError } from './supabaseErrors.js';

const map = (pairs) => Object.fromEntries(pairs);

const FIELD_MAPS = {
  categories: map([
    ['id', 'id'], ['slug', 'slug'], ['name', 'name'], ['tagline', 'tagline'],
    ['description', 'description'], ['image', 'image'], ['tone', 'tone'],
    ['featured', 'featured'], ['sortOrder', 'sort_order'],
    ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  brands: map([
    ['id', 'id'], ['slug', 'slug'], ['name', 'name'], ['tagline', 'tagline'],
    ['logo', 'logo'], ['description', 'description'], ['sortOrder', 'sort_order'],
    ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  products: map([
    ['id', 'id'], ['slug', 'slug'], ['name', 'name'], ['brand', 'brand'],
    ['brandSlug', 'brand_slug'], ['category', 'category'], ['categorySlug', 'category_slug'],
    ['price', 'price'], ['oldPrice', 'old_price'], ['badge', 'badge'], ['image', 'image'],
    ['excerpt', 'excerpt'], ['description', 'description'], ['specs', 'specs'],
    ['features', 'features'], ['status', 'status'], ['featured', 'featured'],
    ['isNew', 'is_new'], ['submittedForReview', 'submitted_for_review'],
    ['publishAt', 'publish_at'], ['publishedAt', 'published_at'],
    ['createdBy', 'created_by'], ['createdByName', 'created_by_name'],
    ['updatedBy', 'updated_by'], ['updatedByName', 'updated_by_name'],
    ['sortOrder', 'sort_order'], ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  services: map([
    ['id', 'id'], ['icon', 'icon'], ['title', 'title'], ['summary', 'summary'],
    ['details', 'details'], ['features', 'features'], ['status', 'status'],
    ['submittedForReview', 'submitted_for_review'], ['publishAt', 'publish_at'],
    ['publishedAt', 'published_at'], ['createdBy', 'created_by'],
    ['createdByName', 'created_by_name'], ['updatedBy', 'updated_by'],
    ['updatedByName', 'updated_by_name'], ['sortOrder', 'sort_order'],
    ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  testimonials: map([
    ['id', 'id'], ['name', 'name'], ['role', 'role'], ['location', 'location'],
    ['quote', 'quote'], ['rating', 'rating'], ['product', 'product'], ['tone', 'tone'],
    ['status', 'status'], ['submittedForReview', 'submitted_for_review'],
    ['publishAt', 'publish_at'], ['publishedAt', 'published_at'],
    ['createdBy', 'created_by'], ['createdByName', 'created_by_name'],
    ['updatedBy', 'updated_by'], ['updatedByName', 'updated_by_name'],
    ['sortOrder', 'sort_order'], ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  articles: map([
    ['id', 'id'], ['slug', 'slug'], ['title', 'title'], ['category', 'category'],
    ['excerpt', 'excerpt'], ['content', 'content'], ['image', 'image'], ['author', 'author'],
    ['date', 'date'], ['readTime', 'read_time'], ['status', 'status'], ['featured', 'featured'],
    ['submittedForReview', 'submitted_for_review'], ['publishAt', 'publish_at'],
    ['publishedAt', 'published_at'], ['createdBy', 'created_by'],
    ['createdByName', 'created_by_name'], ['updatedBy', 'updated_by'],
    ['updatedByName', 'updated_by_name'], ['sortOrder', 'sort_order'],
    ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  comments: map([
    ['id', 'id'], ['articleId', 'article_id'], ['articleSlug', 'article_slug'],
    ['articleTitle', 'article_title'], ['authorName', 'author_name'],
    ['authorEmail', 'author_email'], ['body', 'body'], ['status', 'status'],
    ['createdAt', 'created_at'],
  ]),
  messages: map([
    ['id', 'id'], ['name', 'name'], ['email', 'email'], ['phone', 'phone'],
    ['topic', 'topic'], ['message', 'message'], ['read', 'is_read'], ['date', 'created_at'],
  ]),
  mediaAssets: map([
    ['id', 'id'], ['name', 'name'], ['url', 'url'], ['alt', 'alt'], ['category', 'category'],
    ['type', 'type'], ['source', 'source'], ['width', 'width'], ['height', 'height'],
    ['sizeBytes', 'size_bytes'], ['mimeType', 'mime_type'], ['uploadedBy', 'uploaded_by'],
    ['uploadedByName', 'uploaded_by_name'], ['sortOrder', 'sort_order'],
    ['createdAt', 'created_at'], ['updatedAt', 'updated_at'],
  ]),
  activityLogs: map([
    ['id', 'id'], ['actorId', 'actor_id'], ['actorName', 'actor_name'],
    ['actorEmail', 'actor_email'], ['role', 'role'], ['action', 'action'],
    ['entityType', 'entity_type'], ['entityId', 'entity_id'], ['entityLabel', 'entity_label'],
    ['details', 'details'], ['createdAt', 'created_at'],
  ]),
};

const COLLECTION_TABLES = {
  categories: 'categories',
  brands: 'brands',
  products: 'products',
  services: 'services',
  testimonials: 'testimonials',
  articles: 'articles',
  comments: 'comments',
  messages: 'messages',
  mediaAssets: 'media_assets',
  activityLogs: 'activity_logs',
};

const COLLECTION_ORDER = {
  categories: [['sort_order', true], ['id', true]],
  brands: [['sort_order', true], ['id', true]],
  products: [['sort_order', true], ['id', true]],
  services: [['sort_order', true], ['id', true]],
  testimonials: [['sort_order', true], ['id', true]],
  articles: [['sort_order', true], ['id', true]],
  comments: [['created_at', false]],
  messages: [['created_at', false]],
  mediaAssets: [['sort_order', true], ['created_at', true]],
  activityLogs: [['created_at', false]],
};

const COLLECTION_LABELS = {
  products: 'produk',
  categories: 'kategori',
  services: 'layanan',
  testimonials: 'testimoni',
  articles: 'artikel',
  mediaAssets: 'media',
  comments: 'komentar',
  messages: 'pesan',
  activityLogs: 'log aktivitas',
};

const PUBLIC_COLLECTIONS = ['categories', 'brands', 'products', 'services', 'testimonials', 'articles', 'comments'];

function toDb(collection, entity) {
  const fields = FIELD_MAPS[collection];
  const row = {};
  for (const [jsKey, column] of Object.entries(fields)) {
    if (entity[jsKey] !== undefined) row[column] = entity[jsKey];
  }
  return row;
}

function fromDb(collection, row) {
  if (!row) return null;
  const fields = FIELD_MAPS[collection];
  const entity = {};
  for (const [jsKey, column] of Object.entries(fields)) {
    if (row[column] !== undefined) entity[jsKey] = row[column];
  }
  return entity;
}

function mergeSettings(raw) {
  const defaults = defaultSettings;
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    ...defaults,
    ...data,
    theme: THEMES[data.theme] ? data.theme : defaults.theme,
    socials: { ...defaults.socials, ...(data.socials ?? {}) },
    seo: { ...defaults.seo, ...(data.seo ?? {}) },
    marketplaces: Array.isArray(data.marketplaces) ? data.marketplaces : defaults.marketplaces,
  };
}

/**
 * Adapter produksi: Postgres Supabase via PostgREST.
 * Semua query berjalan dengan JWT pengguna (anon key) sehingga RLS berlaku.
 * Service role key TIDAK pernah dipakai di sini.
 */
export class SupabaseContentRepository extends ContentRepository {
  isDemo = false;

  constructor(client) {
    super();
    this.client = client;
  }

  async #fetchCollection(collection) {
    const table = COLLECTION_TABLES[collection];
    let query = this.client.from(table).select('*');
    for (const [column, ascending] of COLLECTION_ORDER[collection] ?? []) {
      query = query.order(column, { ascending });
    }
    const { data, error } = await query;
    if (error) {
      throw new Error(friendlyError(error, `Gagal memuat data ${COLLECTION_LABELS[collection] ?? collection}.`));
    }
    return (data ?? []).map((row) => fromDb(collection, row));
  }

  async #fetchSettings() {
    const { data, error } = await this.client.from('settings').select('data').eq('id', 'site').maybeSingle();
    if (error) throw new Error(friendlyError(error, 'Gagal memuat pengaturan situs.'));
    return mergeSettings(data?.data);
  }

  async #fetchPages() {
    const { data, error } = await this.client.from('pages').select('id, content').in('id', ['hero', 'about']);
    if (error) throw new Error(friendlyError(error, 'Gagal memuat konten halaman.'));
    const rows = Object.fromEntries((data ?? []).map((row) => [row.id, row.content]));
    return {
      hero: { ...defaultHero, ...(rows.hero ?? {}) },
      about: { ...defaultAbout, ...(rows.about ?? {}) },
    };
  }

  async load(actor = null) {
    const role = actor?.role ?? 'guest';
    const staff = role === 'super_admin' || role === 'admin';
    const editor = role === 'editor';

    const collections = [...PUBLIC_COLLECTIONS];
    if (staff || editor) collections.push('mediaAssets');
    if (staff) collections.push('messages');
    if (role === 'super_admin') collections.push('activityLogs');

    const [collectionResults, settings, pages] = await Promise.all([
      Promise.all(collections.map((collection) => this.#fetchCollection(collection))),
      this.#fetchSettings(),
      this.#fetchPages(),
    ]);

    const data = Object.fromEntries(collections.map((collection, index) => [collection, collectionResults[index]]));

    const state = {
      settings,
      hero: pages.hero,
      about: pages.about,
      categories: data.categories ?? [],
      brands: data.brands ?? [],
      products: data.products ?? [],
      services: data.services ?? [],
      testimonials: data.testimonials ?? [],
      articles: data.articles ?? [],
      comments: data.comments ?? [],
      messages: data.messages ?? [],
      mediaAssets: data.mediaAssets ?? [],
      activityLog: data.activityLogs ?? [],
    };

    return state;
  }

  async #requireUpdated(result, error, fallback) {
    if (error) throw new Error(friendlyError(error, fallback));
    if (!result) throw new Error('Data tidak ditemukan atau Anda tidak memiliki akses untuk mengubahnya.');
    return result;
  }

  async insertEntity(collection, entity) {
    const table = COLLECTION_TABLES[collection];
    const row = toDb(collection, entity);
    // Komentar & pesan dari pengunjung tidak boleh dibaca balik oleh anon
    // (RLS hanya mengizinkan insert), jadi jangan minta representasi baris.
    if (collection === 'comments' || collection === 'messages') {
      const { error } = await this.client.from(table).insert(row);
      if (error) throw new Error(friendlyError(error, `Gagal mengirim ${COLLECTION_LABELS[collection]}.`));
      return entity;
    }
    const { data, error } = await this.client.from(table).insert(row).select('*').single();
    if (error) throw new Error(friendlyError(error, `Gagal menyimpan ${COLLECTION_LABELS[collection] ?? collection}.`));
    return fromDb(collection, data);
  }

  async updateEntity(collection, id, patch) {
    const table = COLLECTION_TABLES[collection];
    const row = toDb(collection, patch);
    const { data, error } = await this.client
      .from(table)
      .update(row)
      .eq('id', id)
      .select('*')
      .single();
    const saved = await this.#requireUpdated(
      data,
      error,
      `Gagal memperbarui ${COLLECTION_LABELS[collection] ?? collection}.`,
    );
    return fromDb(collection, saved);
  }

  async deleteEntity(collection, id) {
    const table = COLLECTION_TABLES[collection];
    const { data, error } = await this.client.from(table).delete().eq('id', id).select('id');
    if (error) throw new Error(friendlyError(error, `Gagal menghapus ${COLLECTION_LABELS[collection] ?? collection}.`));
    if (!data?.length) {
      throw new Error('Data tidak ditemukan atau Anda tidak memiliki akses untuk menghapusnya.');
    }
  }

  async updateSettings(settings) {
    const { data, error } = await this.client
      .from('settings')
      .update({ data: settings })
      .eq('id', 'site')
      .select('data')
      .single();
    if (error) throw new Error(friendlyError(error, 'Gagal menyimpan pengaturan situs.'));
    return mergeSettings(data?.data);
  }

  async updatePage(pageId, content) {
    const { data, error } = await this.client
      .from('pages')
      .update({ content })
      .eq('id', pageId)
      .select('content')
      .single();
    if (error) throw new Error(friendlyError(error, 'Gagal menyimpan konten halaman.'));
    return data?.content ?? content;
  }

  async markAllMessagesRead() {
    const { error } = await this.client.from('messages').update({ is_read: true }).eq('is_read', false);
    if (error) throw new Error(friendlyError(error, 'Gagal menandai pesan sebagai sudah dibaca.'));
  }

  async appendActivity(entry) {
    const row = toDb('activityLogs', entry);
    const { error } = await this.client.from('activity_logs').insert(row);
    if (error) throw new Error(friendlyError(error, 'Gagal mencatat log aktivitas.'));
    return entry;
  }

  async reset() {
    throw new Error(
      'Reset data demo hanya tersedia pada mode lokal. Konten produksi tersimpan di Supabase dan tidak dapat direset dari browser.',
    );
  }
}
