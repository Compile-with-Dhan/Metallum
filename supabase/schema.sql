create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  college text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  slug text primary key check (
    char_length(slug) <= 80
    and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  ),
  quest_code text not null check (char_length(trim(quest_code)) between 1 and 16),
  title text not null check (char_length(trim(title)) between 2 and 120),
  category text not null check (category in ('main', 'pre')),
  tagline text not null default 'TBA',
  description text not null default 'TBA',
  event_date text not null default 'TBA',
  venue text not null default 'TBA',
  prize text not null default 'TBA',
  fee text not null default 'TBA',
  team_size text not null default 'TBA',
  poster_url text,
  rules jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 100,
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

create table if not exists public.admin_access (
  email text primary key check (
    email = lower(trim(email))
    and length(email) between 5 and 254
  ),
  role text not null default 'admin' check (role in ('admin', 'coordinator')),
  added_by text not null,
  note text check (note is null or length(note) <= 120),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_sections (
  key text primary key check (
    key in ('merch', 'accommodation', 'sponsors', 'team')
  ),
  payload jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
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

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

drop trigger if exists accommodation_set_updated_at on public.accommodation_requests;
create trigger accommodation_set_updated_at
before update on public.accommodation_requests
for each row execute function public.set_updated_at();

drop trigger if exists admin_access_set_updated_at on public.admin_access;
create trigger admin_access_set_updated_at
before update on public.admin_access
for each row execute function public.set_updated_at();

drop trigger if exists site_sections_set_updated_at on public.site_sections;
create trigger site_sections_set_updated_at
before update on public.site_sections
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
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.accommodation_requests enable row level security;
alter table public.rate_limits enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.admin_access enable row level security;
alter table public.site_sections enable row level security;

drop policy if exists "anyone reads site sections" on public.site_sections;
create policy "anyone reads site sections" on public.site_sections
  for select to anon, authenticated using (true);

drop policy if exists "anyone reads active events" on public.events;
create policy "anyone reads active events" on public.events
  for select to anon, authenticated using (is_active = true);

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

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
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');

insert into public.events (
  slug, quest_code, title, category, tagline, description, event_date, venue,
  prize, fee, team_size, poster_url, rules, is_active, sort_order
)
values
  ('metalloscope', 'Q-01', 'Metalloscope', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/metalloscope.svg', '["TBA"]'::jsonb, true, 10),
  ('nirman', 'Q-02', 'Nirman', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/nirman.svg', '["TBA"]'::jsonb, true, 20),
  ('dr-a-k-seal-memorial-quiz', 'Q-03', 'Dr. A.K. Seal Memorial Quiz', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/dr-a-k-seal-memorial-quiz.svg', '["TBA"]'::jsonb, true, 30),
  ('metapolish', 'Q-04', 'METAPOLISH', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/metapolish.svg', '["TBA"]'::jsonb, true, 40),
  ('met-tricks', 'Q-05', 'MET-TRICKS', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/met-tricks.svg', '["TBA"]'::jsonb, true, 50),
  ('prorecruit', 'Q-06', 'PRORECRUIT', 'main', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/prorecruit.svg', '["TBA"]'::jsonb, true, 60),
  ('chess', 'Q-07', 'Chess', 'pre', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/chess.svg', '["TBA"]'::jsonb, true, 70),
  ('bgmi', 'Q-08', 'BGMI', 'pre', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/bgmi.webp', '["TBA"]'::jsonb, true, 80),
  ('valorant', 'Q-09', 'VALORANT', 'pre', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/valorant.svg', '["TBA"]'::jsonb, true, 90),
  ('m-code', 'Q-10', 'M-Code', 'pre', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', 'TBA', '/images/events/m-code.svg', '["TBA"]'::jsonb, true, 100)
on conflict (slug) do nothing;

insert into public.profiles (id, email, full_name)
select
  id,
  coalesce(email, ''),
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')
from auth.users
on conflict (id) do nothing;

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

revoke all on public.profiles, public.events, public.event_registrations,
  public.accommodation_requests, public.rate_limits, public.admin_audit_logs,
  public.admin_access, public.site_sections
  from anon, authenticated;

grant select on public.events to anon, authenticated;
grant select on public.site_sections to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.event_registrations to authenticated;
grant select, insert on public.accommodation_requests to authenticated;
grant all privileges on public.admin_access to service_role;

notify pgrst, 'reload schema';
