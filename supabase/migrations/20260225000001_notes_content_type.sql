-- Add content_type column to notes table
-- Distinguishes between Tiptap JSON notes ('tiptap') and AI-generated HTML notes ('html')
ALTER TABLE notes
  ADD COLUMN content_type TEXT NOT NULL DEFAULT 'tiptap'
    CHECK (content_type IN ('tiptap', 'html'));
