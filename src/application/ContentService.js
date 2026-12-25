import {
  CONTENT_STATUS,
  createId,
  excerptOf,
  isContentVisible,
  normalizeContentStatus,
  slugify,
} from '../domain/content.js';
import { PERMISSIONS, ROLES, hasPermission } from '../domain/rbac.js';

const P = PERMISSIONS;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACTIVITY_LIMIT = 500;

const COLLECTION_META = {
  products: {
    label: 'Produk',
    labelField: 'name',
    create: P.PRODUCTS_CREATE,
    edit: P.PRODUCTS_EDIT,
    delete: P.PRODUCTS_DELETE,
    publish: P.PRODUCTS_PUBLISH,
    status: true,
  },
  categories: {
    label: 'Kategori',
    labelField: 'name',
    create: P.CATEGORIES_CREATE,
    edit: P.CATEGORIES_EDIT,
    delete: P.CATEGORIES_DELETE,
  },
  services: {
    label: 'Layanan',
    labelField: 'title',
    create: P.SERVICES_CREATE,
    edit: P.SERVICES_EDIT,
    delete: P.SERVICES_DELETE,
    publish: P.SERVICES_PUBLISH,
    status: true,
  },
  testimonials: {
    label: 'Testimoni',
    labelField: 'name',
    create: P.TESTIMONIALS_CREATE,
    edit: P.TESTIMONIALS_EDIT,
    delete: P.TESTIMONIALS_DELETE,
    publish: P.TESTIMONIALS_PUBLISH,
    status: true,
  },
  articles: {
    label: 'Artikel',
    labelField: 'title',
    create: P.ARTICLES_CREATE,
    edit: P.ARTICLES_EDIT,
    delete: P.ARTICLES_DELETE,
    publish: P.ARTICLES_PUBLISH,
    status: true,
    ownerField: 'createdBy',
  },
  mediaAssets: {
    label: 'Media',
    labelField: 'name',
    create: P.MEDIA_CREATE,
    edit: P.MEDIA_EDIT,
    delete: P.MEDIA_DELETE,
    ownerField: 'uploadedBy',
  },
};

/**
 * Application service — orchestrates all CMS use cases.
 * Every mutating method enforces RBAC here, so permission checks cannot be
 * bypassed by hiding buttons in the UI. The actor is injected by the
 * composition root (container) to keep this layer framework-agnostic.
 */
export class ContentService {
  #repository;
  #state;
  #listeners = new Set();
  #getActor;

  constructor(repository, { getActor } = {}) {
    this.#repository = repository;
    this.#state = repository.load();
    this.#getActor = typeof getActor === 'function' ? getActor : () => null;
  }

  getSnapshot = () => this.#state;

  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  #emit() {
    this.#listeners.forEach((listener) => listener());
  }

  #actor() {
    try {
      return this.#getActor() ?? null;
    } catch {
      return null;
    }
  }

  #require(permission, message) {
    const actor = this.#actor();
    if (!actor || !hasPermission(actor.role, permission)) {
      throw new Error(message || 'Anda tidak memiliki izin untuk melakukan tindakan ini.');
    }
    return actor;
  }

  #appendActivity(state, activity) {
    const actor = this.#actor();
    const entry = {
      id: createId('act'),
      actorId: activity.actorId ?? actor?.id ?? null,
      actorName: activity.actorName ?? actor?.name ?? 'Pengunjung',
      actorEmail: activity.actorEmail ?? actor?.email ?? '',
      role: activity.role ?? actor?.role ?? 'guest',
      action: activity.action,
      entityType: activity.entityType ?? 'content',
      entityId: activity.entityId ?? '',
      entityLabel: activity.entityLabel ?? '',
      details: activity.details ?? '',
      createdAt: activity.createdAt ?? new Date().toISOString(),
    };
    return [entry, ...(state.activityLog ?? [])].slice(0, ACTIVITY_LIMIT);
  }

  #commit(nextState, activity) {
    const next = activity
      ? { ...nextState, activityLog: this.#appendActivity(nextState, activity) }
      : nextState;
    // Persist first; if storage fails, state stays consistent.
    this.#repository.save(next);
    this.#state = next;
    this.#emit();
  }

  #activity(action, details, entityType, entity) {
    const meta = COLLECTION_META[entityType];
    return {
      action,
      details,
      entityType,
      entityId: entity?.id ?? '',
      entityLabel: meta ? (entity?.[meta.labelField] ?? '') : (entity?.name ?? entity?.title ?? ''),
    };
  }

  #uniqueSlug(collection, base, excludeId) {
    const items = this.#state[collection] ?? [];
    const root = slugify(base);
    let candidate = root;
    let counter = 2;
    while (items.some((item) => item.slug === candidate && item.id !== excludeId)) {
      candidate = `${root}-${counter}`;
      counter += 1;
    }
    return candidate;
  }

  #assertCanManageOwned(meta, existing, actor) {
    if (!meta?.ownerField || actor.role !== ROLES.EDITOR || !existing) return;
    const owner = existing[meta.ownerField];
    if (!owner || owner !== actor.id) {
      throw new Error(`Editor hanya dapat mengelola ${meta.label.toLowerCase()} miliknya sendiri.`);
    }
  }

  #normalizeStatus(meta, entity, existing, actor) {
    const now = new Date().toISOString();
    let status = normalizeContentStatus(entity.status ?? existing?.status ?? CONTENT_STATUS.DRAFT);
    const canPublish = hasPermission(actor.role, meta.publish);
    let submittedForReview = Boolean(entity.submittedForReview);
    let publishAt = entity.publishAt ?? existing?.publishAt ?? null;

    if (!canPublish) {
      if (status === CONTENT_STATUS.PUBLISHED || status === CONTENT_STATUS.SCHEDULED) {
        status = CONTENT_STATUS.DRAFT;
        submittedForReview = entity.submittedForReview !== false;
      } else {
        submittedForReview = status === CONTENT_STATUS.DRAFT ? submittedForReview : false;
      }
    } else {
      submittedForReview = status === CONTENT_STATUS.DRAFT ? submittedForReview : false;
      if (status === CONTENT_STATUS.SCHEDULED) {
        const time = publishAt ? new Date(publishAt).getTime() : NaN;
        if (!publishAt || Number.isNaN(time)) {
          throw new Error('Tanggal jadwal publikasi wajib diisi untuk status Terjadwal.');
        }
        publishAt = new Date(time).toISOString();
      }
    }

    if (publishAt && !(status === CONTENT_STATUS.SCHEDULED)) {
      const time = new Date(publishAt).getTime();
      if (!Number.isNaN(time)) publishAt = new Date(time).toISOString();
    }

    return {
      ...entity,
      status,
      publishAt: status === CONTENT_STATUS.SCHEDULED ? publishAt : (publishAt ?? null),
      submittedForReview,
      publishedAt:
        status === CONTENT_STATUS.PUBLISHED
          ? (existing?.publishedAt ?? entity.publishedAt ?? now)
          : (entity.publishedAt ?? existing?.publishedAt ?? null),
    };
  }

  #upsert(collection, entity, idPrefix) {
    const meta = COLLECTION_META[collection];
    const items = this.#state[collection] ?? [];
    const existing = entity.id ? items.find((item) => item.id === entity.id) ?? null : null;
    const actor = this.#require(
      existing ? meta.edit : meta.create,
      `Anda tidak memiliki izin ${existing ? 'mengedit' : 'membuat'} ${meta.label.toLowerCase()}.`,
    );
    this.#assertCanManageOwned(meta, existing, actor);

    if (
      collection === 'articles' &&
      actor.role === ROLES.EDITOR &&
      existing &&
      isContentVisible(existing)
    ) {
      throw new Error(
        'Artikel yang sudah tayang atau terjadwal hanya dapat diubah oleh Admin. Simpan perubahan sebagai draf baru untuk ditinjau.',
      );
    }

    const now = new Date().toISOString();
    let prepared = { ...entity };
    if (meta.ownerField) {
      prepared[meta.ownerField] = existing?.[meta.ownerField] ?? actor.id;
      if (meta.ownerField === 'createdBy') {
        prepared.createdByName = existing?.createdByName ?? actor.name;
      }
      if (meta.ownerField === 'uploadedBy') {
        prepared.uploadedByName = existing?.uploadedByName ?? actor.name;
      }
    }
    prepared.updatedBy = actor.id;
    prepared.updatedByName = actor.name;
    if (!existing && !prepared.createdAt) prepared.createdAt = now;
    if (meta.status) prepared = this.#normalizeStatus(meta, prepared, existing, actor);

    const saved = {
      ...prepared,
      id: existing?.id ?? prepared.id ?? createId(idPrefix),
      updatedAt: now,
    };
    const nextItems = existing
      ? items.map((item) => (item.id === saved.id ? { ...item, ...saved } : item))
      : [saved, ...items];

    const statusNote = meta.status
      ? ` Status: ${existing?.status ?? 'baru'} → ${saved.status}.`
      : '';
    const reviewNote =
      saved.submittedForReview && saved.status === CONTENT_STATUS.DRAFT
        ? ' Menunggu peninjauan Admin.'
        : '';
    this.#commit(
      { ...this.#state, [collection]: nextItems },
      this.#activity(
        `${collection}.${existing ? 'updated' : 'created'}`,
        `${meta.label} "${saved[meta.labelField] ?? saved.id}" ${existing ? 'diperbarui' : 'dibuat'}.${statusNote}${reviewNote}`,
        collection,
        saved,
      ),
    );
    return saved;
  }

  #remove(collection, id) {
    const meta = COLLECTION_META[collection];
    const actor = this.#require(
      meta.delete,
      `Anda tidak memiliki izin menghapus ${meta.label.toLowerCase()}.`,
    );
    const items = this.#state[collection] ?? [];
    const existing = items.find((item) => item.id === id);
    if (!existing) throw new Error(`${meta.label} tidak ditemukan.`);
    this.#assertCanManageOwned(meta, existing, actor);

    const nextState = {
      ...this.#state,
      [collection]: items.filter((item) => item.id !== id),
    };
    if (collection === 'articles') {
      nextState.comments = (this.#state.comments ?? []).filter(
        (comment) => comment.articleId !== id,
      );
    }
    this.#commit(
      nextState,
      this.#activity(
        `${collection}.deleted`,
        `${meta.label} "${existing[meta.labelField] ?? existing.id}" dihapus permanen.`,
        collection,
        existing,
      ),
    );
  }

  /** Record an external activity entry (used by the auth service). */
  recordActivity(entry) {
    if (!entry?.action) return;
    this.#commit({ ...this.#state }, entry);
  }

  // ── Site content ────────────────────────────────────────────────
  updateSettings(patch) {
    this.#require(P.SETTINGS_EDIT, 'Hanya Super Admin yang dapat mengubah pengaturan inti situs.');
    const settings = { ...this.#state.settings, ...patch };
    this.#commit(
      { ...this.#state, settings },
      {
        action: 'settings.updated',
        details: `Pengaturan situs diperbarui (${Object.keys(patch).join(', ')}).`,
        entityType: 'settings',
        entityId: 'settings',
        entityLabel: settings.siteName ?? 'Pengaturan situs',
      },
    );
  }

  updateHero(patch) {
    const actor = this.#require(P.PAGES_EDIT, 'Anda tidak memiliki izin mengedit halaman beranda.');
    void actor;
    this.#commit(
      { ...this.#state, hero: { ...this.#state.hero, ...patch } },
      {
        action: 'pages.home_updated',
        details: 'Konten hero & beranda diperbarui.',
        entityType: 'pages',
        entityId: 'hero',
        entityLabel: 'Hero & Beranda',
      },
    );
  }

  updateAbout(patch) {
    this.#require(P.PAGES_EDIT, 'Anda tidak memiliki izin mengedit halaman Tentang Kami.');
    this.#commit(
      { ...this.#state, about: { ...this.#state.about, ...patch } },
      {
        action: 'pages.about_updated',
        details: 'Konten halaman Tentang Kami diperbarui.',
        entityType: 'pages',
        entityId: 'about',
        entityLabel: 'Tentang Kami',
      },
    );
  }

  // ── Catalog ─────────────────────────────────────────────────────
  upsertProduct(product) {
    const slug = this.#uniqueSlug('products', product.slug || product.name, product.id);
    return this.#upsert(
      'products',
      {
        status: 'draft',
        featured: false,
        isNew: false,
        specs: [],
        features: [],
        ...product,
        slug,
      },
      'prd',
    );
  }

  deleteProduct(id) {
    this.#remove('products', id);
  }

  upsertCategory(category) {
    const slug = this.#uniqueSlug('categories', category.slug || category.name, category.id);
    return this.#upsert('categories', { tone: 'sun', featured: true, ...category, slug }, 'cat');
  }

  deleteCategory(id) {
    const existing = (this.#state.categories ?? []).find((item) => item.id === id);
    if (existing) {
      const usedBy = (this.#state.products ?? []).filter(
        (product) => product.categorySlug === existing.slug,
      ).length;
      if (usedBy > 0) {
        throw new Error(
          `Kategori "${existing.name}" masih digunakan oleh ${usedBy} produk. Pindahkan atau hapus produk tersebut terlebih dahulu.`,
        );
      }
    }
    this.#remove('categories', id);
  }

  // ── Services & social proof ────────────────────────────────────
  upsertService(service) {
    return this.#upsert(
      'services',
      { status: 'draft', icon: 'sparkles', ...service },
      'svc',
    );
  }

  deleteService(id) {
    this.#remove('services', id);
  }

  upsertTestimonial(testimonial) {
    return this.#upsert(
      'testimonials',
      { status: 'draft', rating: 5, tone: 'sun', ...testimonial },
      'tst',
    );
  }

  deleteTestimonial(id) {
    this.#remove('testimonials', id);
  }

  // ── Journal ─────────────────────────────────────────────────────
  upsertArticle(article) {
    const slug = this.#uniqueSlug('articles', article.slug || article.title, article.id);
    const normalized = {
      status: 'draft',
      featured: false,
      author: 'Tim AHI',
      ...article,
      slug,
    };
    if (!normalized.excerpt?.trim()) {
      normalized.excerpt = excerptOf(normalized.content, 'Artikel Air Hangat Indonesia');
    }
    return this.#upsert('articles', normalized, 'art');
  }

  deleteArticle(id) {
    this.#remove('articles', id);
  }

  // ── Comments ────────────────────────────────────────────────────
  submitComment(payload) {
    const article = (this.#state.articles ?? []).find(
      (item) => item.id === payload.articleId || item.slug === payload.articleSlug,
    );
    if (!article || !isContentVisible(article)) {
      throw new Error('Artikel tidak ditemukan atau belum dapat dikomentari.');
    }
    const authorName = String(payload.authorName ?? '').trim();
    const authorEmail = String(payload.authorEmail ?? '').trim();
    const body = String(payload.body ?? '').trim();
    if (!authorName) throw new Error('Nama komentar wajib diisi.');
    if (!EMAIL_PATTERN.test(authorEmail)) throw new Error('Alamat email komentar tidak valid.');
    if (body.length < 3) throw new Error('Isi komentar minimal 3 karakter.');

    const comment = {
      id: createId('cmt'),
      articleId: article.id,
      articleSlug: article.slug,
      articleTitle: article.title,
      authorName,
      authorEmail,
      body,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const actor = this.#actor();
    this.#commit(
      { ...this.#state, comments: [comment, ...(this.#state.comments ?? [])] },
      {
        actorId: actor?.id ?? null,
        actorName: actor?.name ?? authorName,
        actorEmail: actor?.email ?? authorEmail,
        role: actor?.role ?? 'guest',
        action: 'comments.submitted',
        details: `Komentar baru pada "${article.title}" menunggu moderasi.`,
        entityType: 'comments',
        entityId: comment.id,
        entityLabel: article.title,
      },
    );
    return comment;
  }

  moderateComment(id, status) {
    this.#require(P.COMMENTS_MODERATE, 'Anda tidak memiliki izin memoderasi komentar.');
    const nextStatus = ['approved', 'rejected', 'pending'].includes(status) ? status : 'pending';
    const existing = (this.#state.comments ?? []).find((item) => item.id === id);
    if (!existing) throw new Error('Komentar tidak ditemukan.');
    const updated = { ...existing, status: nextStatus };
    this.#commit(
      {
        ...this.#state,
        comments: (this.#state.comments ?? []).map((item) => (item.id === id ? updated : item)),
      },
      {
        action: 'comments.moderated',
        details: `Komentar ${existing.authorName} pada "${existing.articleTitle}" kini berstatus ${nextStatus}.`,
        entityType: 'comments',
        entityId: id,
        entityLabel: existing.articleTitle,
      },
    );
    return updated;
  }

  deleteComment(id) {
    this.#require(P.COMMENTS_DELETE, 'Anda tidak memiliki izin menghapus komentar.');
    const existing = (this.#state.comments ?? []).find((item) => item.id === id);
    if (!existing) throw new Error('Komentar tidak ditemukan.');
    this.#commit(
      { ...this.#state, comments: (this.#state.comments ?? []).filter((item) => item.id !== id) },
      {
        action: 'comments.deleted',
        details: `Komentar ${existing.authorName} pada "${existing.articleTitle}" dihapus.`,
        entityType: 'comments',
        entityId: id,
        entityLabel: existing.articleTitle,
      },
    );
  }

  // ── Media library ───────────────────────────────────────────────
  upsertMedia(asset) {
    const normalized = {
      type: 'image',
      source: 'url',
      category: 'Umum',
      alt: '',
      ...asset,
      name: String(asset.name ?? '').trim(),
      url: String(asset.url ?? '').trim(),
    };
    if (!normalized.name) throw new Error('Nama media wajib diisi.');
    if (!normalized.url) throw new Error('URL media wajib diisi.');
    if (
      !normalized.url.startsWith('/images/') &&
      !normalized.url.startsWith('data:image/') &&
      !/^https:\/\//i.test(normalized.url)
    ) {
      throw new Error('URL media harus berupa path /images/, tautan HTTPS, atau hasil unggahan.');
    }
    return this.#upsert('mediaAssets', normalized, 'media');
  }

  deleteMedia(id) {
    const existing = (this.#state.mediaAssets ?? []).find((item) => item.id === id);
    if (existing && existing.source !== 'library') {
      const { mediaAssets, activityLog, ...rest } = this.#state;
      void mediaAssets;
      void activityLog;
      if (JSON.stringify(rest).includes(JSON.stringify(existing.url).slice(1, -1))) {
        throw new Error(
          `Media "${existing.name}" masih digunakan oleh konten lain. Ganti gambar konten tersebut terlebih dahulu.`,
        );
      }
    }
    this.#remove('mediaAssets', id);
  }

  // ── Inbox / contact form ───────────────────────────────────────
  submitMessage(payload) {
    const message = {
      id: createId('msg'),
      name: payload.name?.trim() ?? '',
      email: payload.email?.trim() ?? '',
      phone: payload.phone?.trim() ?? '',
      topic: payload.topic?.trim() || 'Pertanyaan Umum',
      message: payload.message?.trim() ?? '',
      date: new Date().toISOString(),
      read: false,
    };
    this.#commit(
      { ...this.#state, messages: [message, ...(this.#state.messages ?? [])] },
      {
        actorId: null,
        actorName: message.name || 'Pengunjung',
        actorEmail: message.email,
        role: 'guest',
        action: 'messages.submitted',
        details: `Pesan kontak baru (${message.topic}) dari ${message.name}.`,
        entityType: 'messages',
        entityId: message.id,
        entityLabel: message.topic,
      },
    );
    return message;
  }

  updateMessage(id, patch) {
    this.#require(P.MESSAGES_EDIT, 'Anda tidak memiliki izin mengelola pesan masuk.');
    const existing = (this.#state.messages ?? []).find((item) => item.id === id);
    this.#commit(
      {
        ...this.#state,
        messages: (this.#state.messages ?? []).map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      },
      {
        action: 'messages.updated',
        details: `Pesan dari ${existing?.name ?? id} diperbarui.`,
        entityType: 'messages',
        entityId: id,
        entityLabel: existing?.topic ?? '',
      },
    );
  }

  deleteMessage(id) {
    this.#require(P.MESSAGES_DELETE, 'Anda tidak memiliki izin menghapus pesan masuk.');
    const existing = (this.#state.messages ?? []).find((item) => item.id === id);
    this.#commit(
      { ...this.#state, messages: (this.#state.messages ?? []).filter((item) => item.id !== id) },
      {
        action: 'messages.deleted',
        details: `Pesan dari ${existing?.name ?? id} dihapus.`,
        entityType: 'messages',
        entityId: id,
        entityLabel: existing?.topic ?? '',
      },
    );
  }

  markAllMessagesRead() {
    this.#require(P.MESSAGES_EDIT, 'Anda tidak memiliki izin mengelola pesan masuk.');
    this.#commit(
      {
        ...this.#state,
        messages: (this.#state.messages ?? []).map((item) => ({ ...item, read: true })),
      },
      {
        action: 'messages.all_read',
        details: 'Seluruh pesan masuk ditandai telah dibaca.',
        entityType: 'messages',
        entityId: 'inbox',
        entityLabel: 'Kotak masuk',
      },
    );
  }

  // ── Demo utilities ──────────────────────────────────────────────
  resetContent() {
    this.#require(P.SETTINGS_EDIT, 'Hanya Super Admin yang dapat mereset data demo.');
    const fresh = this.#repository.reset();
    const withLog = {
      ...fresh,
      activityLog: this.#appendActivity(fresh, {
        action: 'system.reset_demo',
        details: 'Seluruh konten dikembalikan ke data demo awal.',
        entityType: 'system',
        entityId: 'content',
        entityLabel: 'Konten situs',
      }),
    };
    this.#repository.save(withLog);
    this.#state = withLog;
    this.#emit();
  }
}
