/**
 * Ubah error Supabase/PostgREST menjadi pesan Bahasa Indonesia yang ramah pengguna.
 * Tidak pernah membocorkan token atau detail internal sensitif.
 */
export function friendlyError(error, fallback = 'Terjadi kesalahan saat menghubungi server.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error || fallback;

  const code = String(error.code ?? '');
  const status = Number(error.status ?? 0);
  const message = String(error.message ?? error.error_description ?? '').trim();
  const lower = message.toLowerCase();

  if (code === '42501' || status === 403 || lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'Anda tidak memiliki izin untuk melakukan tindakan ini.';
  }
  if (code === '23505' || status === 409 || lower.includes('duplicate key') || lower.includes('already exists')) {
    return 'Data dengan nilai unik tersebut sudah ada. Gunakan slug atau nama lain.';
  }
  if (code === '23503' || lower.includes('foreign key')) {
    return 'Data masih terhubung dengan data lain sehingga belum dapat diubah atau dihapus.';
  }
  if (code === '23514' || code === '23502' || code === '22P02' || lower.includes('violates check constraint')) {
    return 'Data yang dikirim tidak valid. Periksa kembali isian Anda.';
  }
  if (code === 'PGRST116' || lower.includes('0 rows') || lower.includes('no rows')) {
    return 'Data tidak ditemukan atau Anda tidak memiliki akses untuk mengubahnya.';
  }
  if (code === 'PGRST301' || status === 401 || lower.includes('jwt')) {
    return 'Sesi Anda sudah berakhir. Silakan masuk kembali.';
  }
  if (code === '57014' || lower.includes('timeout') || lower.includes('fetch failed') || lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Koneksi ke server terputus atau terlalu lama. Periksa jaringan Anda lalu coba lagi.';
  }
  if (status === 429 || lower.includes('rate limit') || lower.includes('too many')) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Coba lagi beberapa saat lagi.';
  }

  return message || fallback;
}

/** Pesan ramah untuk error Supabase Auth saat proses masuk. */
export function friendlyAuthError(error) {
  if (!error) return 'Proses autentikasi gagal.';
  const message = String(error.message ?? error.error_description ?? '').trim();
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) return 'Email atau kata sandi salah.';
  if (lower.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Hubungi Super Admin untuk mengaktifkan akun.';
  }
  if (lower.includes('banned') || lower.includes('user is banned')) {
    return 'Akun ini sedang nonaktif. Hubungi Super Admin untuk mengaktifkannya kembali.';
  }
  if (lower.includes('too many') || lower.includes('rate limit')) {
    return 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat lagi.';
  }
  if (lower.includes('password')) return 'Kata sandi tidak memenuhi kebijakan keamanan.';
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet Anda.';
  }
  return message || friendlyError(error, 'Proses autentikasi gagal.');
}
