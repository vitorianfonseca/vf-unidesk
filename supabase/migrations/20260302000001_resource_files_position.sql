-- Migration: Add position column to resource_files for drag & drop reordering

ALTER TABLE resource_files
  ADD COLUMN IF NOT EXISTS position INTEGER NOT NULL DEFAULT 0;

-- Set initial positions based on creation order (newest = highest position)
UPDATE resource_files
SET position = sub.row_num
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY subject_id ORDER BY created_at ASC) - 1 AS row_num
  FROM resource_files
) sub
WHERE resource_files.id = sub.id;

CREATE INDEX IF NOT EXISTS idx_resource_files_position ON resource_files(subject_id, position);
