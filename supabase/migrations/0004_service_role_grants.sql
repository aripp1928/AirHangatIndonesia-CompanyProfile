-- ============================================================================
-- Air Hangat Indonesia CMS — Hak akses role service_role
-- service_role dipakai hanya oleh script seed & Edge Function admin-users
-- (tidak pernah di browser). RLS tetap dilewati oleh role ini, sehingga
-- privilese tabel eksplisit diperlukan agar operasi server-side berjalan.
-- ============================================================================

grant usage on schema public to service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
