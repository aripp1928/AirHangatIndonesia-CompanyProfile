import { AuthRepository } from '../domain/AuthRepository.js';
import { normalizeEmail } from '../domain/rbac.js';
import { rememberStorage, supabase, supabaseAnonKey } from './supabaseClient.js';
import { friendlyAuthError, friendlyError } from './supabaseErrors.js';

const ADMIN_USERS_ENDPOINT = String(import.meta.env.VITE_ADMIN_USERS_ENDPOINT ?? '').trim();

function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name ?? '',
    email: row.email ?? '',
    role: row.role,
    status: row.status,
    phone: row.phone ?? '',
    bio: row.bio ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at ?? null,
  };
}

async function extractFunctionError(error) {
  if (!error) return null;
  const context = error.context;
  if (context && typeof context.json === 'function') {
    try {
      const body = await context.clone().json();
      if (body?.error) return new Error(body.error);
    } catch {
      // Respons bukan JSON; lanjut ke pesan umum.
    }
  }
  return new Error(friendlyError(error, 'Operasi akun gagal diproses.'));
}

/**
 * Adapter autentikasi & akun produksi di atas Supabase Auth + Postgres.
 * - Kredensial diverifikasi oleh Supabase Auth (tidak pernah di browser).
 * - Profil & role dibaca dari tabel `profiles` dengan RLS.
 * - Operasi admin (buat/ubah/hapus akun) melalui Edge Function `admin-users`.
 */
export class SupabaseAuthRepository extends AuthRepository {
  isDemo = false;

  async init() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(friendlyAuthError(error));
    const session = data.session ?? null;
    if (!session) return { user: null, session: null };
    const user = await this.getProfile(session.user.id);
    return { user, session };
  }

  onAuthStateChange(handler) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Hindari deadlock: panggilan Supabase di dalam callback ditunda ke tick berikutnya.
      setTimeout(() => {
        Promise.resolve(handler(event, session)).catch((error) => {
          console.warn('Auth state change handler:', error?.message ?? error);
        });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }

  async getProfile(id) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(friendlyError(error, 'Gagal membaca profil pengguna.'));
    return mapProfile(data);
  }

  async checkSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    const session = data.session ?? null;
    if (!session) return { user: null, session: null };
    const user = await this.getProfile(session.user.id);
    return { user, session };
  }

  async signIn(email, password, { remember = false } = {}) {
    rememberStorage?.setRemember(remember);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (error) throw new Error(friendlyAuthError(error));

    const session = data.session ?? null;
    const authUser = data.user ?? session?.user ?? null;
    if (!authUser) throw new Error('Respons autentikasi tidak lengkap. Coba lagi.');
    const user = await this.getProfile(authUser.id);
    return { user, session };
  }

  async signOut() {
    try {
      await supabase.auth.signOut();
    } catch {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    }
  }

  async markLogin() {
    try {
      await supabase.rpc('touch_last_login');
    } catch {
      // Statistik login terakhir tidak boleh menggagalkan proses masuk.
    }
  }

  async listProfiles() {
    const { data, error } = await supabase.from('profiles').select('*').order('name');
    if (error) throw new Error(friendlyError(error, 'Gagal memuat daftar pengguna.'));
    return (data ?? []).map(mapProfile);
  }

  async updateOwnProfile(patch = {}) {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) throw new Error('Sesi Anda sudah berakhir. Silakan masuk kembali.');
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: patch.name,
        phone: patch.phone ?? '',
        bio: patch.bio ?? '',
      })
      .eq('id', authData.user.id)
      .select('*')
      .single();
    if (error) throw new Error(friendlyError(error, 'Gagal memperbarui profil.'));
    return mapProfile(data);
  }

  async changePassword(currentPassword, newPassword) {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.email) {
      throw new Error('Sesi Anda sudah berakhir. Silakan masuk kembali.');
    }

    // Verifikasi kata sandi saat ini dengan re-autentikasi sebelum mengubahnya.
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: authData.user.email,
      password: currentPassword,
    });
    if (verifyError) {
      if (String(verifyError.message ?? '').toLowerCase().includes('invalid login credentials')) {
        throw new Error('Kata sandi saat ini salah.');
      }
      throw new Error(friendlyAuthError(verifyError));
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) throw new Error(friendlyAuthError(updateError));
  }

  async #invokeAdminUsers(action, payload) {
    const body = { action, payload };

    // Jalur Cloudflare: endpoint same-origin /api/admin-users (Worker mem-proxy
    // ke Supabase Edge Function dengan JWT pengguna). Tanpa env ini, panggil
    // Supabase Edge Function langsung seperti pada deployment GitHub Pages.
    if (ADMIN_USERS_ENDPOINT) {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw new Error(friendlyAuthError(sessionError));
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error('Sesi tidak ditemukan. Silakan masuk kembali.');

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      if (supabaseAnonKey) headers.apikey = supabaseAnonKey;

      let response;
      try {
        response = await fetch(ADMIN_USERS_ENDPOINT, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });
      } catch {
        throw new Error('Layanan pengguna tidak dapat dihubungi. Periksa koneksi Anda lalu coba lagi.');
      }

      const data = await response.json().catch(() => null);
      if (!response.ok || data?.error) {
        throw new Error(data?.error || `Operasi akun gagal diproses (HTTP ${response.status}).`);
      }
      return data;
    }

    const { data, error } = await supabase.functions.invoke('admin-users', {
      body,
    });
    if (error) throw await extractFunctionError(error);
    if (data?.error) throw new Error(data.error);
    return data;
  }

  async createUser(payload = {}) {
    const data = await this.#invokeAdminUsers('create', payload);
    return mapProfile(data?.user);
  }

  async updateUser(id, patch = {}) {
    const data = await this.#invokeAdminUsers('update', { id, ...patch });
    return mapProfile(data?.user);
  }

  async deleteUser(id) {
    await this.#invokeAdminUsers('delete', { id });
  }

  async resetDemoAccounts() {
    throw new Error(
      'Reset akun demo tidak tersedia saat CMS terhubung ke Supabase. Kelola akun melalui menu Pengguna.',
    );
  }
}
