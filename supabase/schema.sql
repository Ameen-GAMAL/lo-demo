-- Run once in Supabase SQL Editor. Replit Publish does not migrate this database.
create table if not exists public.lo_profiles (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track text not null check (track in ('personal', 'company')),
  name text not null check (char_length(name) between 1 and 36),
  profile_data jsonb not null,
  goal_plans jsonb not null default '[]'::jsonb check (jsonb_typeof(goal_plans) = 'array'),
  updated_at timestamptz not null default now(),
  primary key (user_id, track)
);

alter table public.lo_profiles enable row level security;

drop policy if exists "Users manage only their LŌ profiles" on public.lo_profiles;
create policy "Users manage only their LŌ profiles"
  on public.lo_profiles
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
