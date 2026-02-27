-- Migration: Add abbreviation field to academic_events
-- Allows storing a custom short label for calendar events

ALTER TABLE academic_events
    ADD COLUMN IF NOT EXISTS abbreviation TEXT DEFAULT NULL;
