-- Add 'not_planned' and 'considering' as valid statuses for bug reports
ALTER TABLE public.bug_reports
  DROP CONSTRAINT IF EXISTS bug_reports_status_check;

ALTER TABLE public.bug_reports
  ADD CONSTRAINT bug_reports_status_check
  CHECK (status IN ('open', 'in_progress', 'resolved', 'not_planned', 'considering'));
