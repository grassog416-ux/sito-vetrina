-- PG Custom Lab – Auto Services
-- Schema SQL completo per Supabase (tabelle, RLS e Storage)

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text,
  description text,
  category text not null check (category in ('wrap','verniciatura','vetri-oscurati','fari-oscurati')),
  image_path text not null,
  image_url text not null,
  is_featured boolean not null default false,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;
alter table public.site_settings enable row level security;

-- Public can read only visible items
drop policy if exists "Public read visible gallery" on public.gallery_items;
create policy "Public read visible gallery"
  on public.gallery_items for select
  using (is_visible = true);

-- Authenticated admin has full access
drop policy if exists "Admin full access gallery" on public.gallery_items;
create policy "Admin full access gallery"
  on public.gallery_items for all
  to authenticated
  using (true) with check (true);

drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings"
  on public.site_settings for select using (true);

drop policy if exists "Admin write settings" on public.site_settings;
create policy "Admin write settings"
  on public.site_settings for all
  to authenticated
  using (true) with check (true);

-- Storage bucket "gallery" (lettura pubblica, scrittura solo admin autenticato)
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

drop policy if exists "Public select gallery storage" on storage.objects;
create policy "Public select gallery storage"
  on storage.objects for select
  using (bucket_id = 'gallery');

drop policy if exists "Authenticated insert gallery storage" on storage.objects;
create policy "Authenticated insert gallery storage"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gallery');

drop policy if exists "Authenticated update gallery storage" on storage.objects;
create policy "Authenticated update gallery storage"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery')
  with check (bucket_id = 'gallery');

drop policy if exists "Authenticated delete gallery storage" on storage.objects;
create policy "Authenticated delete gallery storage"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery');

-- Valori iniziali opzionali per le impostazioni del sito
insert into public.site_settings (key, value) values
  ('whatsapp_default_message', 'Ciao! Vorrei maggiori informazioni sui vostri servizi.'),
  ('about_text', 'In PG Custom Lab trasformiamo la passione per i motori in dettagli su misura. Dalla scelta delle pellicole più performanti alla cura artigianale in fase di verniciatura e oscuramento, seguiamo ogni veicolo con precisione, materiali certificati e attenzione maniacale alle finiture.')
on conflict (key) do nothing;
