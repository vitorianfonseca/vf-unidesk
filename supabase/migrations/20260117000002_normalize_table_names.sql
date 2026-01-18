-- Normalize all table names to English for consistency
-- This migration renames Portuguese table names to English equivalents

-- =====================================================
-- RENAME TABLES (Portuguese -> English)
-- =====================================================

-- Rename 'cadeiras' to 'subjects' if it exists and 'subjects' doesn't
-- (Skip if subjects already exists - which it does based on screenshot)
-- The 'subjects' table already exists, so we just need to ensure consistency

-- Rename 'cursos' to 'courses' if needed
ALTER TABLE IF EXISTS cursos RENAME TO courses;

-- Rename 'instituicoes' to 'institutions' if needed
ALTER TABLE IF EXISTS instituicoes RENAME TO institutions;

-- =====================================================
-- ADD MISSING COLUMNS
-- =====================================================

-- Add abbreviation column to subjects table (for short display names in UI)
ALTER TABLE subjects ADD COLUMN IF NOT EXISTS abbreviation TEXT;

-- Create index for efficient lookups by abbreviation
CREATE INDEX IF NOT EXISTS idx_subjects_abbreviation ON subjects(abbreviation);

-- =====================================================
-- UPDATE EXISTING DATA
-- =====================================================

-- Generate abbreviation from name for existing subjects that don't have one
-- Takes first 3-4 characters or first letters of each word
UPDATE subjects
SET abbreviation = UPPER(
  CASE
    WHEN name LIKE '% %' THEN
      -- Multiple words: take first letter of each word (up to 4)
      LEFT(
        REGEXP_REPLACE(name, '[^A-Za-z ]', '', 'g'),
        1
      ) ||
      COALESCE(SUBSTRING(name FROM ' ([A-Za-z])'), '') ||
      COALESCE(SUBSTRING(name FROM ' [A-Za-z]+ ([A-Za-z])'), '') ||
      COALESCE(SUBSTRING(name FROM ' [A-Za-z]+ [A-Za-z]+ ([A-Za-z])'), '')
    ELSE
      -- Single word: take first 3 characters
      LEFT(REGEXP_REPLACE(name, '[^A-Za-z]', '', 'g'), 3)
  END
)
WHERE abbreviation IS NULL OR abbreviation = '';
