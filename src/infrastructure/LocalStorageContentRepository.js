import { ContentRepository } from '../domain/ContentRepository.js';
import { THEMES } from '../domain/content.js';
import { seedContent } from './seedContent.js';

const STORAGE_KEY = 'ahi-cms-content-v1';
const ACTIVITY_LIMIT = 500;

const cloneSeed = () => JSON.parse(JSON.stringify(seedContent));

const CONTENT_COLLECTIONS = [
  'categories',
  'brands',
  'products',
  'services',
  'testimonials',
  'articles',
  'messages',
  'comments',
  'mediaAssets',
];

const BROKEN_IMAGE_REPAIRS = [
  ['/images/posts/panel-surya.jpeg', '/images/hero/hero-3.webp'],
  ['/images/posts/heat-pump-komersial.jpeg', '/images/hero/hero-5.webp'],
  ['/images/posts/service-berkala.jpeg', '/images/about/install-solahart-2.webp'],
];

// Reference-site prices that were captured at the wrong scale (e.g. "Rp1.780"
// for a unit whose siblings cost millions). Only exact legacy values are
// upgraded, so later CMS edits are never overwritten.
const LEGACY_PRICE_REPAIRS = {
  'rinnai-electric-water-heater-res-a10c-02c': ['Rp1.780', 'Rp1.780.000'],
  'rinnai-electric-water-heater-res-a15c-03c': ['Rp2.056', 'Rp2.056.000'],
  'electric-water-heater-rinnai-res-a30c-05c': ['Rp2.701', 'Rp2.701.000'],
  'ariston-solar-water-heater-kairos-thermo-dr-2-100': ['Rp32.832', 'Rp32.831.670'],
};

function repairKnownImages(state) {
  let serialized = JSON.stringify(state);
  for (const [from, to] of BROKEN_IMAGE_REPAIRS) {
    serialized = serialized.split(from).join(to);
  }
  return JSON.parse(serialized);
}

function withSeedDefaults(savedItems, seedItems) {
  return savedItems.map((item) => {
    const seedItem = seedItems.find((candidate) => candidate.id === item.id);
    if (!seedItem) return item;
    const merged = { ...item };
    for (const [key, value] of Object.entries(seedItem)) {
      if (merged[key] === undefined) merged[key] = value;
    }
    return merged;
  });
}

function appendMissingSeedItems(savedItems, seedItems) {
  const knownIds = new Set(savedItems.map((item) => item.id));
  return [...savedItems, ...seedItems.filter((item) => !knownIds.has(item.id))];
}

/** Preserve new seed fields when loading older saved snapshots. */
function hydrate(saved) {
  const base = cloneSeed();
  if (!saved || typeof saved !== 'object') return base;

  const savedVersion = Number(saved.schemaVersion) || 1;
  const shouldMigrate = savedVersion < (base.schemaVersion ?? 5);
  const collections = {};

  for (const collection of CONTENT_COLLECTIONS) {
    const savedItems = Array.isArray(saved[collection]) ? saved[collection] : base[collection];
    const seedItems = base[collection] ?? [];
    collections[collection] = shouldMigrate
      ? appendMissingSeedItems(withSeedDefaults(savedItems, seedItems), seedItems)
      : savedItems;
  }

  if (shouldMigrate) {
    const seedProducts = base.products ?? [];
    const seedIds = new Set(seedProducts.map((p) => p.id));
    const seedSlugs = new Set(seedProducts.map((p) => p.slug));
    const normalizeName = (name) =>
      String(name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const seedNames = new Set(seedProducts.map((p) => normalizeName(p.name)));
    const modelTokens = (name) =>
      String(name ?? '')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(
          (token) =>
            token.length >= 2 &&
            !['electric', 'water', 'heater', 'solar', 'gas', 'heat', 'pump', 'panel', 'surya', 'filter', 'air'].includes(
              token,
            ),
        );
    const isDuplicateOfSeed = (product) =>
      seedProducts.some((seedProduct) => {
        if (seedProduct.brandSlug !== product.brandSlug) return false;
        const seedTokens = modelTokens(seedProduct.name);
        const overlap = modelTokens(product.name).filter((token) => seedTokens.includes(token));
        return overlap.length >= 2 || (overlap.length === 1 && /^\d/.test(overlap[0]));
      });
    collections.products = collections.products.filter(
      (product) =>
        seedIds.has(product.id) ||
        (!seedSlugs.has(product.slug) &&
          !seedNames.has(normalizeName(product.name)) &&
          !isDuplicateOfSeed(product)),
    );

    collections.products = collections.products.map((product) =>
      product.slug === 'daalderop-electric-15l'
        ? { ...product, image: '/images/catalog/daalderop-electric-15l.webp' }
        : product,
    );
  }

  collections.products = (collections.products ?? []).map((product) => {
    const repair = LEGACY_PRICE_REPAIRS[product.slug];
    return repair && product.price === repair[0] ? { ...product, price: repair[1] } : product;
  });

  const hydrated = {
    ...base,
    ...saved,
    schemaVersion: base.schemaVersion ?? 5,
    settings: {
      ...base.settings,
      ...(saved.settings ?? {}),
      theme: THEMES[saved.settings?.theme] ? saved.settings.theme : base.settings.theme,
      seo: { ...base.settings.seo, ...(saved.settings?.seo ?? {}) },
      socials: { ...base.settings.socials, ...(saved.settings?.socials ?? {}) },
      marketplaces: saved.settings?.marketplaces ?? base.settings.marketplaces,
    },
    hero: {
      ...base.hero,
      ...(saved.hero ?? {}),
      stats: saved.hero?.stats ?? base.hero.stats,
    },
    about: {
      ...base.about,
      ...(saved.about ?? {}),
      values: saved.about?.values ?? base.about.values,
      stats: saved.about?.stats ?? base.about.stats,
      missions: saved.about?.missions ?? base.about.missions,
    },
    ...collections,
    activityLog: Array.isArray(saved.activityLog) ? saved.activityLog : [],
  };

  return repairKnownImages(hydrated);
}

/**
 * LocalStorage adapter untuk mode demo lokal (tanpa Supabase).
 * Antarmukanya sama dengan SupabaseContentRepository (async, granular).
 * Tidak untuk produksi — data hanya hidup di browser pengunjung.
 */
export class LocalStorageContentRepository extends ContentRepository {
  isDemo = true;
  #storageKey;

  constructor(storageKey = STORAGE_KEY) {
    super();
    this.#storageKey = storageKey;
  }

  #readState() {
    try {
      const raw = window.localStorage.getItem(this.#storageKey);
      if (!raw) return cloneSeed();
      return hydrate(JSON.parse(raw));
    } catch {
      return cloneSeed();
    }
  }

  #writeState(state) {
    try {
      window.localStorage.setItem(this.#storageKey, JSON.stringify(state));
    } catch (error) {
      if (error?.name === 'QuotaExceededError' || error?.code === 22) {
        throw new Error(
          'Penyimpanan browser penuh. Gunakan gambar dari galeri atau URL agar konten tetap tersimpan.',
          { cause: error },
        );
      }
      throw error;
    }
  }

  async load() {
    return this.#readState();
  }

  async insertEntity(collection, entity) {
    const state = this.#readState();
    const items = state[collection] ?? [];
    state[collection] = [entity, ...items];
    this.#writeState(state);
    return entity;
  }

  async updateEntity(collection, id, patch) {
    const state = this.#readState();
    const items = state[collection] ?? [];
    const existing = items.find((item) => item.id === id);
    if (!existing) throw new Error('Data tidak ditemukan.');
    const updated = { ...existing, ...patch };
    state[collection] = items.map((item) => (item.id === id ? updated : item));
    this.#writeState(state);
    return updated;
  }

  async deleteEntity(collection, id) {
    const state = this.#readState();
    state[collection] = (state[collection] ?? []).filter((item) => item.id !== id);
    if (collection === 'articles') {
      state.comments = (state.comments ?? []).filter((comment) => comment.articleId !== id);
    }
    this.#writeState(state);
  }

  async updateSettings(settings) {
    const state = this.#readState();
    state.settings = settings;
    this.#writeState(state);
  }

  async updatePage(pageId, content) {
    const state = this.#readState();
    state[pageId] = content;
    this.#writeState(state);
  }

  async markAllMessagesRead() {
    const state = this.#readState();
    state.messages = (state.messages ?? []).map((message) => ({ ...message, read: true }));
    this.#writeState(state);
  }

  async appendActivity(entry) {
    const state = this.#readState();
    state.activityLog = [entry, ...(state.activityLog ?? [])].slice(0, ACTIVITY_LIMIT);
    this.#writeState(state);
    return entry;
  }

  async reset() {
    try {
      window.localStorage.removeItem(this.#storageKey);
    } catch {
      // Ignore storage errors while resetting; fall through to fresh seed.
    }
    return cloneSeed();
  }
}
