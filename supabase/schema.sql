-- ============================================================
-- Mom's Living Garden — Supabase schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- Gardens table
create table if not exists gardens (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  owner_id    uuid references auth.users,
  edit_token  uuid default gen_random_uuid() not null,
  mom_name    text not null,
  your_name   text not null,
  letter      text,
  created_at  timestamptz default now()
);

-- Memories table
create table if not exists memories (
  id          uuid primary key default gen_random_uuid(),
  garden_id   uuid references gardens(id) on delete cascade,
  title       text not null,
  story       text,
  year        text,
  image_url   text,
  planted_by  text default 'gift-giver',
  slot_index  integer,
  created_at  timestamptz default now()
);

-- Garden views table (optional analytics)
create table if not exists garden_views (
  id          uuid primary key default gen_random_uuid(),
  garden_id   uuid references gardens(id) on delete cascade,
  viewed_at   timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

-- alter table gardens enable row level security;
-- alter table memories enable row level security;
-- alter table garden_views enable row level security;

-- -- Gardens: anyone can read; only creator can write
-- create policy "gardens_public_read"
--   on gardens for select using (true);

-- create policy "gardens_owner_write"
--   on gardens for all using (auth.uid() = owner_id);

-- -- Gardens: allow anonymous insert (owner_id set by default to auth.uid())
-- create policy "gardens_authenticated_insert"
--   on gardens for insert with check (auth.uid() = owner_id);

-- -- Memories: anyone can read; anyone can insert (mom adds her own)
-- create policy "memories_public_read"
--   on memories for select using (true);

-- create policy "memories_anyone_insert"
--   on memories for insert with check (true);

-- -- Memories: gift-giver (owner) can delete their own memories
-- create policy "memories_owner_delete"
--   on memories for delete using (
--     exists (
--       select 1 from gardens
--       where gardens.id = memories.garden_id
--         and gardens.owner_id = auth.uid()
--     )
--   );

-- -- Garden views: anyone can insert
-- create policy "garden_views_anyone_insert"
--   on garden_views for insert with check (true);

-- ============================================================
-- Storage bucket
-- ============================================================

insert into storage.buckets (id, name, public)
values ('memory-images', 'memory-images', true)
on conflict (id) do nothing;

-- -- Storage RLS
-- create policy "memory_images_public_read"
--   on storage.objects for select
--   using (bucket_id = 'memory-images');

-- create policy "memory_images_owner_upload"
--   on storage.objects for insert
--   with check (
--     bucket_id = 'memory-images'
--     and auth.uid() is not null
--   );
