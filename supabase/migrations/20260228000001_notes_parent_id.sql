-- Add parent_id to notes for Notion-like page hierarchy
-- A note can be a sub-page of another note

ALTER TABLE notes
  ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES notes(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_notes_parent_id ON notes(parent_id);
