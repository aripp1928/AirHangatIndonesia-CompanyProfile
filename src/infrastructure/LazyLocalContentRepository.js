import { ContentRepository } from '../domain/ContentRepository.js';

let repositoryPromise = null;

/** Muat adapter demo (beserta seed katalog) hanya saat mode demo benar-benar dipakai. */
function getRepository() {
  repositoryPromise ??= import('./LocalStorageContentRepository.js').then(
    ({ LocalStorageContentRepository }) => new LocalStorageContentRepository(),
  );
  return repositoryPromise;
}

/**
 * Proksi lazy untuk LocalStorageContentRepository. Pada build produksi
 * (Supabase), chunk seed katalog 273 produk tidak pernah diunduh pengunjung.
 */
export class LazyLocalContentRepository extends ContentRepository {
  isDemo = true;

  async load(...args) {
    return (await getRepository()).load(...args);
  }

  async insertEntity(...args) {
    return (await getRepository()).insertEntity(...args);
  }

  async updateEntity(...args) {
    return (await getRepository()).updateEntity(...args);
  }

  async deleteEntity(...args) {
    return (await getRepository()).deleteEntity(...args);
  }

  async updateSettings(...args) {
    return (await getRepository()).updateSettings(...args);
  }

  async updatePage(...args) {
    return (await getRepository()).updatePage(...args);
  }

  async markAllMessagesRead(...args) {
    return (await getRepository()).markAllMessagesRead(...args);
  }

  async appendActivity(...args) {
    return (await getRepository()).appendActivity(...args);
  }

  async reset(...args) {
    return (await getRepository()).reset(...args);
  }
}
