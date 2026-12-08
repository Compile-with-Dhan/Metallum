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

drop trigger if exists admin_access_set_updated_at on public.admin_access;
create trigger admin_access_set_updated_at
before update on public.admin_access
for each row execute function public.set_updated_at();

alter table public.admin_access enable row level security;

revoke all on public.admin_access from anon, authenticated;
grant all privileges on public.admin_access to service_role;

notify pgrst, 'reload schema';
