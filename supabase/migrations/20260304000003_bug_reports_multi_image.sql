-- Support multiple images per bug report
ALTER TABLE public.bug_reports
  ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';
