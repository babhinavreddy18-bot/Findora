-- Findora Supabase Database Schema
-- Safe to re-run in Supabase Dashboard -> SQL Editor

create table if not exists public.reported_items (
  id text primary key,
  type text not null check (type in ('lost', 'found')),
  name text not null,
  category text not null,
  description text not null,
  location text not null,
  date_time text not null,
  image_url text not null default '',
  reporter_name text not null,
  reporter_email text not null,
  university_id text not null default 'iitb',
  university_name text not null default 'IIT Bombay',
  status text not null default 'open' check (status in ('open', 'matched', 'verification_pending', 'recovered')),
  verification_hint text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_matches (
  id text primary key,
  lost_item_id text not null references public.reported_items(id) on delete cascade,
  found_item_id text not null references public.reported_items(id) on delete cascade,
  confidence integer not null check (confidence >= 0 and confidence <= 100),
  reasons jsonb not null default '[]'::jsonb,
  verification_status text not null default 'unverified' check (
    verification_status in ('unverified', 'in_progress', 'pending_admin_review', 'verified', 'rejected')
  ),
  engine_mode text not null default 'demo_heuristic' check (engine_mode in ('demo_heuristic', 'gemini_vision')),
  created_at timestamptz not null default now()
);

create table if not exists public.verification_sessions (
  id text primary key,
  match_id text not null references public.ai_matches(id) on delete cascade,
  claimant_name text not null,
  claimant_email text not null,
  status text not null default 'unverified' check (
    status in ('unverified', 'in_progress', 'pending_admin_review', 'verified', 'rejected')
  ),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  questions jsonb not null default '[]'::jsonb,
  messages jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_activities (
  id text primary key,
  action text not null,
  title text not null,
  description text not null,
  timestamp timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id text primary key,
  email text unique not null,
  full_name text not null,
  university_id text not null default 'iitb',
  university_name text not null default 'IIT Bombay',
  auth_provider text not null default 'otp' check (auth_provider in ('google', 'otp', 'sso')),
  role text not null default 'Member' check (role in ('Member', 'Staff', 'Admin')),
  last_sign_in_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Upgrade existing tables safely if already created
alter table public.reported_items add column if not exists university_id text not null default 'iitb';
alter table public.reported_items add column if not exists university_name text not null default 'IIT Bombay';
alter table public.user_profiles add column if not exists university_id text not null default 'iitb';
alter table public.user_profiles add column if not exists university_name text not null default 'IIT Bombay';

-- Grant schema and table privileges to Supabase API roles
grant usage on schema public to anon, authenticated;
grant all on public.reported_items to anon, authenticated;
grant all on public.ai_matches to anon, authenticated;
grant all on public.verification_sessions to anon, authenticated;
grant all on public.platform_activities to anon, authenticated;
grant all on public.user_profiles to anon, authenticated;

-- Enable Row Level Security
alter table public.reported_items enable row level security;
alter table public.ai_matches enable row level security;
alter table public.verification_sessions enable row level security;
alter table public.platform_activities enable row level security;
alter table public.user_profiles enable row level security;

-- Development policies (drop first so script is safe to re-run)
drop policy if exists "Allow public read/write reported_items" on public.reported_items;
create policy "Allow public read/write reported_items"
  on public.reported_items for all using (true) with check (true);

drop policy if exists "Allow public read/write ai_matches" on public.ai_matches;
create policy "Allow public read/write ai_matches"
  on public.ai_matches for all using (true) with check (true);

drop policy if exists "Allow public read/write verification_sessions" on public.verification_sessions;
create policy "Allow public read/write verification_sessions"
  on public.verification_sessions for all using (true) with check (true);

drop policy if exists "Allow public read/write platform_activities" on public.platform_activities;
create policy "Allow public read/write platform_activities"
  on public.platform_activities for all using (true) with check (true);

drop policy if exists "Allow public read/write user_profiles" on public.user_profiles;
create policy "Allow public read/write user_profiles"
  on public.user_profiles for all using (true) with check (true);

-- Optional: Create a public storage bucket for uploaded item photos
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

drop policy if exists "Public access for item-images" on storage.objects;
create policy "Public access for item-images"
  on storage.objects for all
  using (bucket_id = 'item-images')
  with check (bucket_id = 'item-images');

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
