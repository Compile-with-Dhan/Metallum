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

drop trigger if exists site_sections_set_updated_at on public.site_sections;
create trigger site_sections_set_updated_at
before update on public.site_sections
for each row execute function public.set_updated_at();

alter table public.site_sections enable row level security;

drop policy if exists "anyone reads site sections" on public.site_sections;
create policy "anyone reads site sections" on public.site_sections
  for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on public.site_sections to service_role;

revoke all on public.site_sections from anon, authenticated;
grant select on public.site_sections to anon, authenticated;

notify pgrst, 'reload schema';
