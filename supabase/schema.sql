create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  college text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_slug text not null,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 3 and 254),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  college text not null check (char_length(trim(college)) between 2 and 120),
  team_name text check (team_name is null or char_length(trim(team_name)) <= 120),
  created_at timestamptz not null default now(),
  unique (user_id, event_slug)
);

create index if not exists event_registrations_slug_created_idx
  on public.event_registrations (event_slug, created_at desc);

create table if not exists public.accommodation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 3 and 254),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  college text not null check (char_length(trim(college)) between 2 and 120),
  check_in date not null,
  check_out date not null,
  notes text check (notes is null or char_length(notes) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id),
  check (check_out >= check_in)
);

create table if not exists public.rate_limits (
  key text primary key,
  hits integer not null default 1,
  reset_at timestamptz not null
);

create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  admin_email text not null,
  action text not null,
  target text,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists accommodation_set_updated_at on public.accommodation_requests;
create trigger accommodation_set_updated_at
before update on public.accommodation_requests
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_reset timestamptz := v_now + make_interval(secs => p_window_seconds);
  v_hits integer;
begin
  if p_limit <= 0 or p_window_seconds <= 0 or char_length(p_key) < 8 then
    return false;
  end if;

  insert into public.rate_limits as rl (key, hits, reset_at)
  values (p_key, 1, v_reset)
  on conflict (key) do update
    set hits = case
      when rl.reset_at <= v_now then 1
      else rl.hits + 1
    end,
    reset_at = case
      when rl.reset_at <= v_now then v_reset
      else rl.reset_at
    end
  returning hits into v_hits;

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer)
  to service_role;

alter table public.profiles enable row level security;
alter table public.event_registrations enable row level security;
alter table public.accommodation_requests enable row level security;
alter table public.rate_limits enable row level security;
alter table public.admin_audit_logs enable row level security;

revoke all on public.profiles, public.event_registrations,
  public.accommodation_requests, public.rate_limits, public.admin_audit_logs
  from anon, authenticated;

grant select on public.profiles to authenticated;
grant select on public.event_registrations to authenticated;
grant insert (user_id, event_slug, full_name, email, phone, college, team_name)
  on public.event_registrations to authenticated;
grant select on public.accommodation_requests to authenticated;
grant insert (user_id, full_name, email, phone, college, check_in, check_out, notes)
  on public.accommodation_requests to authenticated;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "read own registrations" on public.event_registrations;
create policy "read own registrations" on public.event_registrations
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own registrations" on public.event_registrations;
create policy "insert own registrations" on public.event_registrations
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "read own accommodation" on public.accommodation_requests;
create policy "read own accommodation" on public.accommodation_requests
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own accommodation" on public.accommodation_requests;
create policy "insert own accommodation" on public.accommodation_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);

insert into public.profiles (id, email, full_name)
select
  id,
  coalesce(email, ''),
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')
from auth.users
on conflict (id) do nothing;
