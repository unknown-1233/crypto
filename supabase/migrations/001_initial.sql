-- Zero-Cost Crypto Side Hustle Tracker — Supabase schema
-- Migration 001: initial schema with RLS

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  created_at timestamptz default now(),
  onboarding_completed boolean default false
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using ( auth.uid() = id );

create policy "profiles_insert_own"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "profiles_update_own"
  on public.profiles for update
  using ( auth.uid() = id );

-- ---------------------------------------------------------------------------
-- opportunities
-- ---------------------------------------------------------------------------
create table public.opportunities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  project_name text not null,
  category text not null,
  chain text not null default '',
  status text not null default 'Researching',
  confidence text not null default 'Speculative',
  effort text not null default 'Medium',
  est_time text not null default '',
  est_reward text not null default '',
  risk_notes text not null default '',
  requirements text[] not null default '{}',
  official_url text not null default '',
  wallet_label text not null default '',
  next_action_date text not null default '',
  notes text not null default '',
  flags jsonb not null default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.opportunities enable row level security;

alter table public.opportunities
  add constraint opportunities_user_id_project_name_key unique (user_id, project_name);

create policy "opportunities_select_own"
  on public.opportunities for select
  using ( auth.uid() = user_id );

create policy "opportunities_insert_own"
  on public.opportunities for insert
  with check ( auth.uid() = user_id );

create policy "opportunities_update_own"
  on public.opportunities for update
  using ( auth.uid() = user_id );

create policy "opportunities_delete_own"
  on public.opportunities for delete
  using ( auth.uid() = user_id );

-- ---------------------------------------------------------------------------
-- activity_logs
-- ---------------------------------------------------------------------------
create table public.activity_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date text not null default '',
  project text not null default '',
  wallet_label text not null default '',
  action text not null default '',
  time_spent text not null default '',
  fee_spent text not null default '',
  result text not null default 'Success',
  notes text not null default '',
  created_at timestamptz default now()
);

alter table public.activity_logs enable row level security;

create policy "activity_logs_select_own"
  on public.activity_logs for select
  using ( auth.uid() = user_id );

create policy "activity_logs_insert_own"
  on public.activity_logs for insert
  with check ( auth.uid() = user_id );

create policy "activity_logs_update_own"
  on public.activity_logs for update
  using ( auth.uid() = user_id );

create policy "activity_logs_delete_own"
  on public.activity_logs for delete
  using ( auth.uid() = user_id );

-- ---------------------------------------------------------------------------
-- coin_networks
-- ---------------------------------------------------------------------------
create table public.coin_networks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  token text not null,
  network text not null,
  fee_level text not null default 'Low',
  settlement_speed text not null default '',
  acceptance text not null default '',
  best_use text not null default '',
  notes text not null default ''
);

alter table public.coin_networks enable row level security;

alter table public.coin_networks
  add constraint coin_networks_user_id_token_network_key unique (user_id, token, network);

create policy "coin_networks_select_own"
  on public.coin_networks for select
  using ( auth.uid() = user_id );

create policy "coin_networks_insert_own"
  on public.coin_networks for insert
  with check ( auth.uid() = user_id );

create policy "coin_networks_update_own"
  on public.coin_networks for update
  using ( auth.uid() = user_id );

create policy "coin_networks_delete_own"
  on public.coin_networks for delete
  using ( auth.uid() = user_id );

-- ---------------------------------------------------------------------------
-- safety_acknowledgements
-- ---------------------------------------------------------------------------
create table public.safety_acknowledgements (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  item_key text not null,
  acknowledged_at timestamptz default now()
);

alter table public.safety_acknowledgements enable row level security;

alter table public.safety_acknowledgements
  add constraint safety_acknowledgements_user_id_item_key_key unique (user_id, item_key);

create policy "safety_acknowledgements_select_own"
  on public.safety_acknowledgements for select
  using ( auth.uid() = user_id );

create policy "safety_acknowledgements_insert_own"
  on public.safety_acknowledgements for insert
  with check ( auth.uid() = user_id );

create policy "safety_acknowledgements_update_own"
  on public.safety_acknowledgements for update
  using ( auth.uid() = user_id );

create policy "safety_acknowledgements_delete_own"
  on public.safety_acknowledgements for delete
  using ( auth.uid() = user_id );

-- ---------------------------------------------------------------------------
-- updated_at trigger for opportunities
-- ---------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_opportunities_updated_at
  before update on public.opportunities
  for each row
  execute function public.handle_updated_at();
