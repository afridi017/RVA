-- =============================================================================
-- Minimal own-Supabase schema for the restored portfolio.
-- Run this once in YOUR Supabase project: SQL Editor -> New query -> Run.
--
-- It creates exactly the tables/buckets the captured frontend reads and
-- writes (reverse-engineered from the production bundles):
--   projects, certificates, experiences, gallery_photos,
--   portfolio_comments, profiles (admin role lookup)
--   storage buckets: profile-images, project-images, certificate-images
--
-- Column notes: names were recovered from the bundles' PostgREST calls.
-- If a column name in your existing project differs, adjust the INSERT
-- in api/comment.js (portfolio_comments) or the dashboard forms.
-- =============================================================================

-- ---------------------------------------------------------------- tables ----
create table if not exists public.projects (
  id          bigint generated always as identity primary key,
  title       text not null,
  slug        text,
  description text,
  image_url   text,
  technologies text[],
  category    text,
  url         text,
  created_at  timestamptz not null default now()
);

create table if not exists public.certificates (
  id             bigint generated always as identity primary key,
  title          text not null,
  issuer         text,
  category       text,
  image_url      text,
  credential_url text,
  created_at     timestamptz not null default now()
);

create table if not exists public.experiences (
  id           bigint generated always as identity primary key,
  title        text,
  role         text,
  company      text,
  description  text,
  image_url    text,
  order_index  integer,
  created_at   timestamptz not null default now()
);

create table if not exists public.gallery_photos (
  id         bigint generated always as identity primary key,
  image_url  text not null,
  caption    text,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_comments (
  id            bigint generated always as identity primary key,
  user_name     text not null,
  content       text not null,
  profile_image text,
  is_pinned     boolean not null default false,
  created_at    timestamptz not null default now()
);

-- Admin lookup table used by the captured /login + dashboard guard:
-- a signed-in user is an admin iff profiles.role = 'admin' for their id.
create table if not exists public.profiles (
  id    uuid primary key,
  role  text not null default 'user',
  email text
);

-- ------------------------------------------------------------------- RLS ----
alter table public.projects           enable row level security;
alter table public.certificates       enable row level security;
alter table public.experiences        enable row level security;
alter table public.gallery_photos     enable row level security;
alter table public.portfolio_comments enable row level security;
alter table public.profiles           enable row level security;

-- Public read access for portfolio content (the site is public).
drop policy if exists "public read projects"           on public.projects;
drop policy if exists "public read certificates"       on public.certificates;
drop policy if exists "public read experiences"        on public.experiences;
drop policy if exists "public read gallery_photos"     on public.gallery_photos;
drop policy if exists "public read portfolio_comments" on public.portfolio_comments;
drop policy if exists "public read profiles"           on public.profiles;

create policy "public read projects"
  on public.projects for select using (true);
create policy "public read certificates"
  on public.certificates for select using (true);
create policy "public read experiences"
  on public.experiences for select using (true);
create policy "public read gallery_photos"
  on public.gallery_photos for select using (true);
create policy "public read portfolio_comments"
  on public.portfolio_comments for select using (true);
create policy "public read profiles"
  on public.profiles for select using (true);

-- Guestbook inserts normally go through POST /api/comment with the
-- server-only service-role key (which bypasses RLS). This anon insert
-- policy is an optional fallback if you run the endpoint with the
-- anon/publishable key instead.
drop policy if exists "public insert portfolio_comments" on public.portfolio_comments;
create policy "public insert portfolio_comments"
  on public.portfolio_comments for insert to anon, authenticated
  with check (true);

-- Admin write access: authenticated users whose profiles.role = 'admin'.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

drop policy if exists "admin write projects"           on public.projects;
drop policy if exists "admin write certificates"       on public.certificates;
drop policy if exists "admin write experiences"        on public.experiences;
drop policy if exists "admin write gallery_photos"     on public.gallery_photos;
drop policy if exists "admin write portfolio_comments" on public.portfolio_comments;

create policy "admin write projects"
  on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write certificates"
  on public.certificates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write experiences"
  on public.experiences for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write gallery_photos"
  on public.gallery_photos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write portfolio_comments"
  on public.portfolio_comments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------- realtime ----
-- The homepage subscribes to postgres_changes on these two tables.
do $$
begin
  alter publication supabase_realtime add table public.experiences;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.portfolio_comments;
exception when duplicate_object then null;
end $$;

-- --------------------------------------------------------------- storage ----
insert into storage.buckets (id, name, public)
values ('profile-images',     'profile-images',     true),
       ('project-images',     'project-images',     true),
       ('certificate-images', 'certificate-images', true)
on conflict (id) do nothing;

-- Public read for all three buckets.
drop policy if exists "public read profile-images"     on storage.objects;
drop policy if exists "public read project-images"     on storage.objects;
drop policy if exists "public read certificate-images" on storage.objects;

create policy "public read profile-images"
  on storage.objects for select to public
  using (bucket_id = 'profile-images');
create policy "public read project-images"
  on storage.objects for select to public
  using (bucket_id = 'project-images');
create policy "public read certificate-images"
  on storage.objects for select to public
  using (bucket_id = 'certificate-images');

-- Guestbook avatar uploads happen from the browser with the publishable
-- key (anon role), so anon needs insert/update on profile-images only.
drop policy if exists "anon upload profile-images"      on storage.objects;
drop policy if exists "anon update profile-images"      on storage.objects;
drop policy if exists "admin write project-images"      on storage.objects;
drop policy if exists "admin write certificate-images"  on storage.objects;

create policy "anon upload profile-images"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'profile-images');
create policy "anon update profile-images"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'profile-images')
  with check (bucket_id = 'profile-images');

-- Dashboard uploads (projects/certificates) are admin-only.
create policy "admin write project-images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and public.is_admin());
create policy "admin write certificate-images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'certificate-images' and public.is_admin());

-- ----------------------------------------------------------------- seeds ----
-- (Intentionally no seed data: content is yours to add via the dashboard,
--  keeping the captured layout but with your own information.)
