-- Add slug column to subjects for human-readable URLs

CREATE EXTENSION IF NOT EXISTS unaccent;

ALTER TABLE subjects ADD COLUMN IF NOT EXISTS slug TEXT;

-- Generate initial slugs from name (unaccent + lowercase + hyphenate)
UPDATE subjects
SET slug = lower(regexp_replace(unaccent(name), '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

-- Handle duplicates within the same user by appending a counter
WITH ranked AS (
  SELECT id, slug,
    ROW_NUMBER() OVER (PARTITION BY user_id, slug ORDER BY created_at) AS rn
  FROM subjects
)
UPDATE subjects s
SET slug = s.slug || '-' || r.rn
FROM ranked r
WHERE s.id = r.id AND r.rn > 1;

ALTER TABLE subjects ALTER COLUMN slug SET NOT NULL;

ALTER TABLE subjects ADD CONSTRAINT subjects_user_id_slug_unique UNIQUE(user_id, slug);
