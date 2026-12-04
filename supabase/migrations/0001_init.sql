create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  slug text primary key,
  registration_open boolean not null default false
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  event_slug text not null references public.events(slug),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  college text not null check (char_length(college) between 2 and 120),
  created_at timestamptz not null default now(),
  unique (user_id, event_slug)
);

create table if not exists public.accommodation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references public.profiles(id) on delete cascade,
  phone text not null check (phone ~ '^[0-9]{10}$'),
  college text not null check (char_length(college) between 2 and 120),
  check_in date not null,
  check_out date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  check (check_out > check_in)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.accommodation_requests enable row level security;

revoke all on public.profiles, public.events, public.registrations,
  public.accommodation_requests from anon, authenticated;

grant select on public.events to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.registrations to authenticated;
grant insert (event_slug, phone, college) on public.registrations to authenticated;
grant select on public.accommodation_requests to authenticated;
grant insert (phone, college, check_in, check_out)
  on public.accommodation_requests to authenticated;

drop policy if exists "anyone reads events" on public.events;
create policy "anyone reads events" on public.events
  for select to anon, authenticated using (true);

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "read own registrations" on public.registrations;
create policy "read own registrations" on public.registrations
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "register for open events" on public.registrations;
create policy "register for open events" on public.registrations
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.events e
      where e.slug = event_slug and e.registration_open
    )
  );

drop policy if exists "read own accommodation" on public.accommodation_requests;
create policy "read own accommodation" on public.accommodation_requests
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "request accommodation" on public.accommodation_requests;
create policy "request accommodation" on public.accommodation_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);

insert into public.events (slug, registration_open)
values
  ('metalloscope', false),
  ('dr-a-k-seal-memorial-quiz', false),
  ('valorant', false),
  ('bgmi', false)
on conflict (slug) do nothing;

insert into public.profiles (id, full_name, email)
select id, raw_user_meta_data ->> 'full_name', email
from auth.users
on conflict (id) do nothing;
