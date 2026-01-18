-- Add abbreviation column to subjects table
-- This column is used for short display names in the UI

ALTER TABLE subjects ADD COLUMN IF NOT EXISTS abbreviation TEXT;

-- Create index for efficient lookups by abbreviation
CREATE INDEX IF NOT EXISTS idx_subjects_abbreviation ON subjects(abbreviation);
