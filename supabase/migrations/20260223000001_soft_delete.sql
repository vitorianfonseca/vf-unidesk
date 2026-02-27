-- Migration: Add soft-delete support to notes and resource_files
-- Deleted items appear in Trash for 15 days before being permanently removed

ALTER TABLE notes
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

ALTER TABLE resource_files
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Index for efficient trash queries (deleted items within 15 days)
CREATE INDEX IF NOT EXISTS idx_notes_deleted_at ON notes(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_resource_files_deleted_at ON resource_files(deleted_at) WHERE deleted_at IS NOT NULL;
