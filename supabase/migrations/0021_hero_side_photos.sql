-- The two small photos beside the large one in the home page hero, chosen in
-- Admin > Settings. While a slot is empty the home page fills it with the
-- newest gallery photo, as before.
alter table site_settings
  add column if not exists hero_side_1_path text,
  add column if not exists hero_side_2_path text;
