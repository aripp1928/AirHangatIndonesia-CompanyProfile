-- ============================================================================
-- Air Hangat Indonesia CMS — RBAC + Row Level Security
-- Aturan role mengikuti src/domain/rbac.js. Wajib dijalankan setelah 0001_schema.
-- ============================================================================

-- ── Helper role aktif (security definer, aman dari rekursi RLS) ─────────────
create or replace function public.my_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid() and status = 'active'
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  )
$$;

create or replace function public.has_role(roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.my_role() = any(roles), false)
$$;

revoke all on function public.my_role() from public;
revoke all on function public.is_active_user() from public;
revoke all on function public.has_role(public.app_role[]) from public;
grant execute on function public.my_role() to anon, authenticated;
grant execute on function public.is_active_user() to anon, authenticated;
grant execute on function public.has_role(public.app_role[]) to anon, authenticated;

-- Catat waktu masuk terakhir tanpa membuka kolom profil untuk ditulis bebas.
create or replace function public.touch_last_login()
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
  set last_login_at = now()
  where id = auth.uid() and status = 'active';
$$;

revoke all on function public.touch_last_login() from public;
grant execute on function public.touch_last_login() to authenticated;

-- ── Aktifkan RLS di semua tabel ─────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.articles enable row level security;
alter table public.comments enable row level security;
alter table public.messages enable row level security;
alter table public.media_assets enable row level security;
alter table public.activity_logs enable row level security;
alter table public.settings enable row level security;
alter table public.pages enable row level security;
alter table public.content_revisions enable row level security;

-- ── PROFILES ────────────────────────────────────────────────────────────────
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or public.my_role() = 'super_admin'
    or (public.my_role() = 'admin' and role in ('editor', 'subscriber'))
  );

-- Kolom yang boleh diubah sendiri oleh pemilik akun. Role, status, email dan
-- last_login_at tidak dapat diubah dari browser (hanya lewat Edge Function).
grant select on public.profiles to authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name, phone, bio, avatar_url) on public.profiles to authenticated;

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = auth.uid() and status = 'active')
  with check (id = auth.uid());

-- ── KATEGORI & MEREK ────────────────────────────────────────────────────────
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "categories_manage_staff" on public.categories;
create policy "categories_manage_staff" on public.categories
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

drop policy if exists "brands_select_public" on public.brands;
create policy "brands_select_public" on public.brands
  for select to anon, authenticated using (true);

drop policy if exists "brands_manage_staff" on public.brands;
create policy "brands_manage_staff" on public.brands
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

-- ── PRODUK ──────────────────────────────────────────────────────────────────
-- Publik hanya melihat produk tayang atau terjadwal yang sudah jatuh tempo.
-- Admin & Super Admin melihat seluruh status.
drop policy if exists "products_select" on public.products;
create policy "products_select" on public.products
  for select to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and publish_at is not null and publish_at <= now())
    or public.has_role(array['super_admin', 'admin']::public.app_role[])
  );

drop policy if exists "products_write" on public.products;
create policy "products_write" on public.products
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

-- ── LAYANAN & TESTIMONI ─────────────────────────────────────────────────────
drop policy if exists "services_select" on public.services;
create policy "services_select" on public.services
  for select to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and publish_at is not null and publish_at <= now())
    or public.has_role(array['super_admin', 'admin']::public.app_role[])
  );

drop policy if exists "services_write" on public.services;
create policy "services_write" on public.services
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

drop policy if exists "testimonials_select" on public.testimonials;
create policy "testimonials_select" on public.testimonials
  for select to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and publish_at is not null and publish_at <= now())
    or public.has_role(array['super_admin', 'admin']::public.app_role[])
  );

drop policy if exists "testimonials_write" on public.testimonials;
create policy "testimonials_write" on public.testimonials
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

-- ── ARTIKEL (editor hanya draf miliknya sendiri) ────────────────────────────
drop policy if exists "articles_select" on public.articles;
create policy "articles_select" on public.articles
  for select to anon, authenticated
  using (
    status = 'published'
    or (status = 'scheduled' and publish_at is not null and publish_at <= now())
    or public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[])
  );

drop policy if exists "articles_insert" on public.articles;
create policy "articles_insert" on public.articles
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and (
      public.has_role(array['super_admin', 'admin']::public.app_role[])
      or (public.my_role() = 'editor' and status = 'draft')
    )
  );

drop policy if exists "articles_update" on public.articles;
create policy "articles_update" on public.articles
  for update to authenticated
  using (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (
      public.my_role() = 'editor'
      and created_by = auth.uid()
      and status = 'draft'
    )
  )
  with check (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (
      public.my_role() = 'editor'
      and created_by = auth.uid()
      and status = 'draft'
    )
  );

drop policy if exists "articles_delete" on public.articles;
create policy "articles_delete" on public.articles
  for delete to authenticated
  using (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (
      public.my_role() = 'editor'
      and created_by = auth.uid()
      and status = 'draft'
    )
  );

-- ── KOMENTAR ────────────────────────────────────────────────────────────────
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments
  for select to anon, authenticated
  using (
    status = 'approved'
    or public.has_role(array['super_admin', 'admin']::public.app_role[])
  );

drop policy if exists "comments_insert_public" on public.comments;
create policy "comments_insert_public" on public.comments
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and char_length(trim(author_name)) >= 1
    and author_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and char_length(trim(body)) >= 3
  );

drop policy if exists "comments_moderate" on public.comments;
create policy "comments_moderate" on public.comments
  for update to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

drop policy if exists "comments_delete" on public.comments;
create policy "comments_delete" on public.comments
  for delete to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]));

-- ── PESAN MASUK ─────────────────────────────────────────────────────────────
drop policy if exists "messages_insert_public" on public.messages;
create policy "messages_insert_public" on public.messages
  for insert to anon, authenticated
  with check (
    is_read = false
    and char_length(trim(name)) >= 2
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and char_length(trim(message)) >= 5
  );

drop policy if exists "messages_manage_staff" on public.messages;
create policy "messages_manage_staff" on public.messages
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin']::public.app_role[]));

-- ── MEDIA LIBRARY ───────────────────────────────────────────────────────────
drop policy if exists "media_select_staff" on public.media_assets;
create policy "media_select_staff" on public.media_assets
  for select to authenticated
  using (public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[]));

drop policy if exists "media_insert_staff" on public.media_assets;
create policy "media_insert_staff" on public.media_assets
  for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[])
  );

drop policy if exists "media_update" on public.media_assets;
create policy "media_update" on public.media_assets
  for update to authenticated
  using (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (public.my_role() = 'editor' and uploaded_by = auth.uid())
  )
  with check (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (public.my_role() = 'editor' and uploaded_by = auth.uid())
  );

drop policy if exists "media_delete" on public.media_assets;
create policy "media_delete" on public.media_assets
  for delete to authenticated
  using (
    public.has_role(array['super_admin', 'admin']::public.app_role[])
    or (public.my_role() = 'editor' and uploaded_by = auth.uid())
  );

-- ── LOG AKTIVITAS ───────────────────────────────────────────────────────────
drop policy if exists "activity_select_super" on public.activity_logs;
create policy "activity_select_super" on public.activity_logs
  for select to authenticated
  using (public.my_role() = 'super_admin');

drop policy if exists "activity_insert_actor_or_guest" on public.activity_logs;
create policy "activity_insert_actor_or_guest" on public.activity_logs
  for insert to anon, authenticated
  with check (
    (auth.uid() is null and actor_id is null and role = 'guest')
    or (
      auth.uid() is not null
      and actor_id = auth.uid()
      and public.is_active_user()
    )
  );

-- ── PENGATURAN & HALAMAN ────────────────────────────────────────────────────
drop policy if exists "settings_select_public" on public.settings;
create policy "settings_select_public" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "settings_update_super" on public.settings;
create policy "settings_update_super" on public.settings
  for update to authenticated
  using (public.my_role() = 'super_admin')
  with check (public.my_role() = 'super_admin');

drop policy if exists "pages_select_public" on public.pages;
create policy "pages_select_public" on public.pages
  for select to anon, authenticated using (true);

drop policy if exists "pages_manage_editors" on public.pages;
create policy "pages_manage_editors" on public.pages
  for all to authenticated
  using (public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[]))
  with check (public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[]));

-- ── REVISI KONTEN (hanya baca lewat API; ditulis oleh trigger) ──────────────
drop policy if exists "revisions_select_editors" on public.content_revisions;
create policy "revisions_select_editors" on public.content_revisions
  for select to authenticated
  using (public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[]));

-- ── Hak akses dasar tabel untuk role API Supabase ───────────────────────────
grant select on public.categories, public.brands, public.settings, public.pages to anon, authenticated;
grant select on public.products, public.services, public.testimonials, public.articles, public.comments to anon, authenticated;

grant insert on public.comments, public.messages, public.activity_logs to anon, authenticated;
grant select on public.messages to authenticated;

grant select, insert, update, delete on
  public.categories, public.brands, public.products, public.services, public.testimonials, public.articles
  to authenticated;

grant update, delete on public.comments to authenticated;
grant update, delete on public.messages to authenticated;

grant select, insert, update, delete on public.media_assets to authenticated;
grant select on public.activity_logs to authenticated;
grant insert on public.activity_logs to authenticated;

grant update on public.settings to authenticated;
grant select, insert, update, delete on public.pages to authenticated;
grant select on public.content_revisions to authenticated;
