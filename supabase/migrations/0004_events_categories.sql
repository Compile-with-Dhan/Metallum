insert into public.events (slug, registration_open)
values
  ('metalloscope', false),
  ('nirman', false),
  ('dr-a-k-seal-memorial-quiz', false),
  ('metapolish', false),
  ('met-tricks', false),
  ('prorecruit', false),
  ('chess', false),
  ('bgmi', false),
  ('valorant', false),
  ('m-code', false)
on conflict (slug) do nothing;
