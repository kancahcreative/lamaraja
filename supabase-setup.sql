create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'editor'
);
create table public.articles (
  id bigint generated always as identity primary key,
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image_url text,
  read_minutes int default 4,
  author text default 'Tim Lamaraja',
  category text default 'Tips Karier',
  meta_title text,
  meta_keywords text,
  published boolean default false,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
alter table public.articles enable row level security;

-- hanya user yang terdaftar di profiles yang boleh mengelola
create policy "baca profil sendiri" on public.profiles for select using (id = auth.uid());
create policy "ubah nama sendiri" on public.profiles for update using (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy "publik baca artikel terbit" on public.articles for select using (published);
create policy "admin kelola artikel" on public.articles for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid()))
  with check (exists (select 1 from public.profiles where id = auth.uid()));

insert into storage.buckets (id, name, public) values ('article-images', 'article-images', true);
create policy "admin upload gambar" on storage.objects for insert to authenticated
  with check (bucket_id = 'article-images' and exists (select 1 from public.profiles where id = auth.uid()));

-- Setelah membuat user di Authentication > Users, jalankan (ganti emailnya):
-- insert into public.profiles (id, full_name, role)
-- select id, 'Admin Lamaraja', 'admin' from auth.users where email = 'EMAIL_ADMIN';
