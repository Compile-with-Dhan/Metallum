alter table public.registrations
  add column if not exists in_game_name text,
  add column if not exists in_game_id text;

alter table public.registrations
  drop constraint if exists registrations_esports_fields_check;

alter table public.registrations
  add constraint registrations_esports_fields_check check (
    (event_slug not in ('bgmi', 'valorant'))
    or (
      in_game_name is not null
      and char_length(trim(in_game_name)) between 2 and 60
      and in_game_id is not null
      and char_length(trim(in_game_id)) between 2 and 60
    )
  ) not valid;

grant insert (event_slug, phone, college, in_game_name, in_game_id)
  on public.registrations to authenticated;
