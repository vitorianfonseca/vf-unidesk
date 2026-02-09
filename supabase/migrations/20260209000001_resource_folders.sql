-- Migration: Create resource_folders and resource_files tables
-- These store the "Recursos" tab data in SubjectDetail, previously in localStorage

-- Resource folders (with icon and color for UI customization)
CREATE TABLE IF NOT EXISTS resource_folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES resource_folders(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'folder',
    color TEXT NOT NULL DEFAULT '#888888',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resource files (metadata for files stored in Supabase Storage)
CREATE TABLE IF NOT EXISTS resource_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES resource_folders(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    file_type TEXT NOT NULL DEFAULT 'file',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_resource_folders_user_id ON resource_folders(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_folders_subject_id ON resource_folders(subject_id);
CREATE INDEX IF NOT EXISTS idx_resource_folders_parent_id ON resource_folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_resource_files_user_id ON resource_files(user_id);
CREATE INDEX IF NOT EXISTS idx_resource_files_subject_id ON resource_files(subject_id);
CREATE INDEX IF NOT EXISTS idx_resource_files_folder_id ON resource_files(folder_id);

-- Updated_at trigger for resource_folders
CREATE TRIGGER update_resource_folders_updated_at
    BEFORE UPDATE ON resource_folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE resource_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own resource folders"
    ON resource_folders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own resource folders"
    ON resource_folders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own resource folders"
    ON resource_folders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own resource folders"
    ON resource_folders FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own resource files"
    ON resource_files FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own resource files"
    ON resource_files FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own resource files"
    ON resource_files FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own resource files"
    ON resource_files FOR DELETE USING (auth.uid() = user_id);
