-- Organization details shown on the public site (footer, home page trust
-- section, Contact) and the "as of" date for the home page numbers, so all of
-- it is edited from Admin > Settings. Every column is optional: the site hides
-- a line until it has a value.
alter table site_settings
  add column if not exists stats_as_of text,
  add column if not exists ein text,
  add column if not exists mailing_address text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text;
