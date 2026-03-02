alter table public.bug_reports
  add column if not exists image_url text;
