-- Run this entire file in your Supabase SQL editor

-- USERS TABLE
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  name text not null default '',
  username text not null unique,
  bio text default '',
  avatar_url text default '',
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table public.users enable row level security;
create policy "Users can read all profiles" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);

-- CARDS TABLE
create table public.cards (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null default 'My Card',
  slug text not null unique,
  logo_url text default '',
  bio text default '',
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table public.cards enable row level security;
create policy "Cards are public" on public.cards for select using (true);
create policy "Owners can insert cards" on public.cards for insert with check (auth.uid() = user_id);
create policy "Owners can update cards" on public.cards for update using (auth.uid() = user_id);
create policy "Owners can delete cards" on public.cards for delete using (auth.uid() = user_id);

-- LINKS TABLE
create table public.links (
  id uuid default gen_random_uuid() primary key,
  card_id uuid references public.cards(id) on delete cascade not null,
  label text not null default 'Link',
  url text not null default 'https://',
  display_order integer default 0,
  click_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table public.links enable row level security;
create policy "Links are public" on public.links for select using (true);
create policy "Owners can insert links" on public.links for insert with check (
  auth.uid() = (select user_id from public.cards where id = card_id)
);
create policy "Owners can update links" on public.links for update using (
  auth.uid() = (select user_id from public.cards where id = card_id)
);
create policy "Anyone can increment clicks" on public.links for update using (true);
create policy "Owners can delete links" on public.links for delete using (
  auth.uid() = (select user_id from public.cards where id = card_id)
);

-- STORAGE BUCKET for avatars and logos
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
create policy "Anyone can view avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "Auth users can upload avatars" on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
create policy "Auth users can update avatars" on storage.objects for update using (bucket_id = 'avatars' and auth.role() = 'authenticated');
