-- Percentagem minima de presencas exigida por cadeira.
-- 75% e o valor mais comum em Portugal; cada cadeira pode ter o seu.
ALTER TABLE subjects
  ADD COLUMN IF NOT EXISTS min_attendance_pct INTEGER NOT NULL DEFAULT 75;

ALTER TABLE subjects
  DROP CONSTRAINT IF EXISTS subjects_min_attendance_pct_range;

ALTER TABLE subjects
  ADD CONSTRAINT subjects_min_attendance_pct_range
  CHECK (min_attendance_pct BETWEEN 0 AND 100);
