-- ============================================================================
-- Air Hangat Indonesia CMS — skema utama (Postgres / Supabase)
-- Jalankan lewat Supabase SQL Editor atau `supabase db push`.
-- ============================================================================

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('super_admin', 'admin', 'editor', 'subscriber');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.account_status as enum ('active', 'disabled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'published', 'scheduled', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.comment_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

-- ── Profil pengguna (cermin auth.users + role/status) ───────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null unique,
  role public.app_role not null default 'subscriber',
  status public.account_status not null default 'active',
  phone text not null default '',
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_status_idx on public.profiles (status);

-- ── Helper: updated_at ──────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Sinkronisasi auth.users → profiles ──────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role, status)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    new.email,
    'subscriber',
    'active'
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.handle_user_email_updated();

-- ── Konten situs ────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  image text not null default '',
  tone text not null default 'sun',
  featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brands (
  id text primary key,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  logo text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  brand text not null default '',
  brand_slug text not null default '',
  category text not null default '',
  category_slug text not null references public.categories (slug) on update cascade,
  price text not null default '',
  old_price text not null default '',
  badge text not null default '',
  image text not null default '',
  excerpt text not null default '',
  description text not null default '',
  specs jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  status public.content_status not null default 'published',
  featured boolean not null default false,
  is_new boolean not null default false,
  submitted_for_review boolean not null default false,
  publish_at timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_by_name text not null default '',
  updated_by uuid references public.profiles (id) on delete set null,
  updated_by_name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_brand_slug_idx on public.products (brand_slug);
create index if not exists products_category_slug_idx on public.products (category_slug);
create index if not exists products_status_idx on public.products (status);

create table if not exists public.services (
  id text primary key,
  icon text not null default 'sparkles',
  title text not null,
  summary text not null default '',
  details text not null default '',
  features jsonb not null default '[]'::jsonb,
  status public.content_status not null default 'draft',
  submitted_for_review boolean not null default false,
  publish_at timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_by_name text not null default '',
  updated_by uuid references public.profiles (id) on delete set null,
  updated_by_name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id text primary key,
  name text not null,
  role text not null default '',
  location text not null default '',
  quote text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  product text not null default '',
  tone text not null default 'sun',
  status public.content_status not null default 'draft',
  submitted_for_review boolean not null default false,
  publish_at timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_by_name text not null default '',
  updated_by uuid references public.profiles (id) on delete set null,
  updated_by_name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null default '',
  excerpt text not null default '',
  content text not null default '',
  image text not null default '',
  author text not null default 'Tim AHI',
  date date,
  read_time text not null default '4 menit',
  status public.content_status not null default 'draft',
  featured boolean not null default false,
  submitted_for_review boolean not null default false,
  publish_at timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_by_name text not null default '',
  updated_by uuid references public.profiles (id) on delete set null,
  updated_by_name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_idx on public.articles (status);

create table if not exists public.comments (
  id text primary key,
  article_id text not null references public.articles (id) on delete cascade,
  article_slug text not null default '',
  article_title text not null default '',
  author_name text not null,
  author_email text not null,
  body text not null,
  status public.comment_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists comments_article_idx on public.comments (article_id);
create index if not exists comments_status_idx on public.comments (status);

create table if not exists public.messages (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  topic text not null default 'Pertanyaan Umum',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_idx on public.messages (created_at desc);

create table if not exists public.media_assets (
  id text primary key,
  name text not null,
  url text not null,
  alt text not null default '',
  category text not null default 'Umum',
  type text not null default 'image',
  source text not null default 'url',
  width integer,
  height integer,
  size_bytes bigint,
  mime_type text,
  uploaded_by uuid references public.profiles (id) on delete set null,
  uploaded_by_name text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id text primary key,
  actor_id uuid,
  actor_name text not null default '',
  actor_email text not null default '',
  role text not null default 'guest',
  action text not null,
  entity_type text not null default 'content',
  entity_id text not null default '',
  entity_label text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);
create index if not exists activity_logs_action_idx on public.activity_logs (action);

-- ── Pengaturan situs & halaman (JSON terdokumentasi) ────────────────────────
create table if not exists public.settings (
  id text primary key default 'site' check (id = 'site'),
  data jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  id text primary key check (id in ('hero', 'about')),
  content jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.settings (id, data) values ('site', '{}'::jsonb) on conflict (id) do nothing;
insert into public.pages (id, content) values
  ('hero', '{}'::jsonb),
  ('about', '{}'::jsonb)
on conflict (id) do nothing;

-- ── Audit revisi konten (ditulis oleh trigger, tidak bisa dimanipulasi klien)
create table if not exists public.content_revisions (
  id bigint generated always as identity primary key,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  snapshot jsonb not null default '{}'::jsonb,
  actor_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists content_revisions_entity_idx
  on public.content_revisions (entity_type, entity_id, created_at desc);

create or replace function public.log_content_revision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_entity_id text;
  v_snapshot jsonb;
begin
  if tg_op = 'INSERT' then
    v_action := 'created';
    v_entity_id := new.id;
    v_snapshot := to_jsonb(new);
  elsif tg_op = 'UPDATE' then
    v_action := 'updated';
    v_entity_id := new.id;
    v_snapshot := to_jsonb(new);
  else
    v_action := 'deleted';
    v_entity_id := old.id;
    v_snapshot := to_jsonb(old);
  end if;

  insert into public.content_revisions (entity_type, entity_id, action, snapshot, actor_id)
  values (tg_table_name, v_entity_id, v_action, v_snapshot, auth.uid());

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- ── Trigger updated_at + audit ──────────────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'categories', 'brands', 'products', 'services',
    'testimonials', 'articles', 'media_assets'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end $$;

drop trigger if exists set_updated_at on public.settings;
create trigger set_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.pages;
create trigger set_updated_at before update on public.pages
  for each row execute function public.set_updated_at();

do $$
declare
  t text;
begin
  foreach t in array array[
    'categories', 'products', 'services', 'testimonials', 'articles'
  ]
  loop
    execute format('drop trigger if exists log_content_revision on public.%I', t);
    execute format(
      'create trigger log_content_revision after insert or update or delete on public.%I for each row execute function public.log_content_revision()',
      t
    );
  end loop;
end $$;

drop trigger if exists log_settings_revision on public.settings;
create trigger log_settings_revision after update on public.settings
  for each row execute function public.log_content_revision();

drop trigger if exists log_pages_revision on public.pages;
create trigger log_pages_revision after insert or update or delete on public.pages
  for each row execute function public.log_content_revision();
