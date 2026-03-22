-- ============================================================
-- Lumina Learning — Storage Buckets
-- ============================================================

-- Avatars bucket (public, 2MB limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152, -- 2MB
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do nothing;

-- Course images bucket (public)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-images',
  'course-images',
  true,
  5242880, -- 5MB
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do nothing;

-- ============================================================
-- Storage RLS policies
-- ============================================================

-- Avatars: anyone can read, users can upload/update/delete their own
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Course images: anyone can read, authenticated users can upload
create policy "Course images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'course-images');

create policy "Authenticated users can upload course images"
  on storage.objects for insert
  with check (
    bucket_id = 'course-images'
    and auth.role() = 'authenticated'
  );
