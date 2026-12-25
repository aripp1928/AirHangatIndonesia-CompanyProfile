-- ============================================================================
-- Air Hangat Indonesia CMS — Supabase Storage bucket "media"
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Publik boleh membaca objek di bucket publik (URL publik juga dilayani tanpa
-- policy ini, tetapi diperlukan untuk list/streaming yang konsisten).
drop policy if exists "Media public read" on storage.objects;
create policy "Media public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

-- Staf CMS mengunggah ke folder berisi UUID miliknya: media/<user-id>/<file>.
drop policy if exists "Media staff upload" on storage.objects;
create policy "Media staff upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[])
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Media staff update" on storage.objects;
create policy "Media staff update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'media'
    and (
      public.has_role(array['super_admin', 'admin']::public.app_role[])
      or (
        public.my_role() = 'editor'
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  )
  with check (
    bucket_id = 'media'
    and public.has_role(array['super_admin', 'admin', 'editor']::public.app_role[])
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Media staff delete" on storage.objects;
create policy "Media staff delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'media'
    and (
      public.has_role(array['super_admin', 'admin']::public.app_role[])
      or (
        public.my_role() = 'editor'
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );
