/**
 * Port (kontrak) untuk autentikasi & manajemen akun.
 * Implementasi produksi: Supabase Auth (lihat SupabaseAuthRepository).
 * Implementasi demo lokal: LocalStorageAuthRepository.
 */
export class AuthRepository {
  /** @returns {boolean} true bila memakai penyimpanan demo lokal. */
  isDemo = false;

  /** @returns {Promise<{ user: object|null, session: object|null }>} */
  async init() {
    throw new Error('AuthRepository.init() belum diimplementasikan.');
  }

  /** @returns {() => void} fungsi berhenti berlangganan */
  onAuthStateChange() {
    throw new Error('AuthRepository.onAuthStateChange() belum diimplementasikan.');
  }

  async signIn() {
    throw new Error('AuthRepository.signIn() belum diimplementasikan.');
  }

  async signOut() {
    throw new Error('AuthRepository.signOut() belum diimplementasikan.');
  }

  /** @returns {Promise<{ user: object|null, session: object|null }>} */
  async checkSession() {
    throw new Error('AuthRepository.checkSession() belum diimplementasikan.');
  }

  async listProfiles() {
    throw new Error('AuthRepository.listProfiles() belum diimplementasikan.');
  }

  async updateOwnProfile() {
    throw new Error('AuthRepository.updateOwnProfile() belum diimplementasikan.');
  }

  async changePassword() {
    throw new Error('AuthRepository.changePassword() belum diimplementasikan.');
  }

  async createUser() {
    throw new Error('AuthRepository.createUser() belum diimplementasikan.');
  }

  async updateUser() {
    throw new Error('AuthRepository.updateUser() belum diimplementasikan.');
  }

  async deleteUser() {
    throw new Error('AuthRepository.deleteUser() belum diimplementasikan.');
  }

  async resetDemoAccounts() {
    throw new Error('Reset akun demo tidak didukung pada adapter ini.');
  }
}
