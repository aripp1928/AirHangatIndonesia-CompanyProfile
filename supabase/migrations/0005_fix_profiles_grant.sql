-- ============================================================================
-- Perbaikan hak akses tabel profiles untuk role authenticated.
-- Policy RLS "profiles_select" sudah ada, tetapi privilese SELECT tabel belum
-- diberikan sehingga pengguna yang login gagal membaca profilnya sendiri.
-- ============================================================================

grant select on public.profiles to authenticated;
