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

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "anyone reads active events" on public.events;
create policy "anyone reads active events" on public.events
  for select to anon, authenticated using (is_active = true);

grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

revoke all on public.events from anon, authenticated;
grant select on public.events to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.event_registrations to authenticated;
grant select, insert on public.accommodation_requests to authenticated;

revoke all on public.rate_limits, public.admin_audit_logs
  from anon, authenticated;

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

notify pgrst, 'reload schema';

select slug, quest_code, title, category, is_active
from public.events
order by sort_order, quest_code;
