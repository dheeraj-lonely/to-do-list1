-- Smart To-Do & Notes — Supabase / PostgreSQL schema
-- Run this in the Supabase SQL editor when connecting a backend.
-- The local build uses a localStorage adapter with the same record shape,
-- so migrating to these tables is a drop-in swap of src/lib/storage.ts.

create extension if not exists "pgcrypto";

-- Users (extends the auth.users table managed by Supabase Auth)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  priority text not null check (priority in ('high', 'medium', 'low')),
  category text not null default 'Uncategorized',
  due_date timestamptz,
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  content text not null default '',
  category text not null default 'Personal',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  reminder_time timestamptz not null,
  notification_status text not null default 'scheduled'
    check (notification_status in ('scheduled', 'sent', 'dismissed')),
  created_at timestamptz not null default now(),
  unique (task_id, reminder_time)  -- prevents duplicate reminders
);

-- Row Level Security: users can only access their own rows
alter table public.users enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.reminders enable row level security;

create policy "users read own profile" on public.users
  for select using (auth.uid() = id);
create policy "users update own profile" on public.users
  for update using (auth.uid() = id);

create policy "tasks owner all" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "notes owner all" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reminders owner all" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-sync a profile row on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
