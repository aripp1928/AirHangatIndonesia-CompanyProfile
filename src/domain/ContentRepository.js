/**
 * Port (kontrak) untuk persistensi konten CMS.
 * Implementasi produksi: SupabaseContentRepository (Postgres + RLS).
 * Implementasi demo lokal: LocalStorageContentRepository.
 */
export class ContentRepository {
  /** @returns {boolean} true bila memakai penyimpanan demo lokal. */
  isDemo = false;

  /** @returns {Promise<object>} snapshot konten lengkap sesuai hak akses viewer */
  async load() {
    throw new Error('ContentRepository.load() belum diimplementasikan');
  }

  async insertEntity() {
    throw new Error('ContentRepository.insertEntity() belum diimplementasikan');
  }

  async updateEntity() {
    throw new Error('ContentRepository.updateEntity() belum diimplementasikan');
  }

  async deleteEntity() {
    throw new Error('ContentRepository.deleteEntity() belum diimplementasikan');
  }

  async updateSettings() {
    throw new Error('ContentRepository.updateSettings() belum diimplementasikan');
  }

  async updatePage() {
    throw new Error('ContentRepository.updatePage() belum diimplementasikan');
  }

  async markAllMessagesRead() {
    throw new Error('ContentRepository.markAllMessagesRead() belum diimplementasikan');
  }

  async appendActivity() {
    throw new Error('ContentRepository.appendActivity() belum diimplementasikan');
  }

  async reset() {
    throw new Error('ContentRepository.reset() belum diimplementasikan');
  }
}
