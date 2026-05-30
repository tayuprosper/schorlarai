-- Add content and word_count columns to projects table for single-document mode
ALTER TABLE projects ADD COLUMN IF NOT EXISTS content TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0;
