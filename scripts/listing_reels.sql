-- Montero Listing Reels: order table + private storage bucket.
-- Run once in the Supabase dashboard (project lfaqxsuscjtabsvrhlrd) > SQL Editor.
-- Safe to run more than once.

create table if not exists public.listing_reel_orders (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  name             text not null,
  email            text not null,
  brokerage        text,
  headline         text not null,
  highlights       text[] not null default '{}',
  photo_paths      text[] not null default '{}',
  logo_path        text,
  rights_confirmed boolean not null default false,
  status           text not null default 'new'
);

create index if not exists listing_reel_orders_created_at_idx on public.listing_reel_orders (created_at desc);
create index if not exists listing_reel_orders_email_idx on public.listing_reel_orders (email);

-- Only the server (service role) reads or writes orders. No public policies.
alter table public.listing_reel_orders enable row level security;

-- Private bucket for listing photos and logos (8 MB per file, images only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-reels', 'listing-reels', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
