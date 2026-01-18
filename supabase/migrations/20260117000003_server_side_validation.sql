-- VF Unidesk - Server-Side Validation RPC Functions
-- Created: 2026-01-17
-- Description: RPC functions with proper validation for data integrity
-- Related Issue: #13

-- =====================================================
-- SUBJECTS VALIDATION
-- =====================================================

-- Create subject with validation
CREATE OR REPLACE FUNCTION create_subject(
    p_name TEXT,
    p_abbreviation TEXT,
    p_code TEXT DEFAULT NULL,
    p_credits INTEGER DEFAULT NULL,
    p_color TEXT DEFAULT NULL,
    p_semester INTEGER DEFAULT NULL,
    p_academic_year TEXT DEFAULT NULL,
    p_professor TEXT DEFAULT NULL,
    p_room TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_subject_id UUID;
BEGIN
    -- Get current user
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Validate required fields
    IF p_name IS NULL OR TRIM(p_name) = '' THEN
        RAISE EXCEPTION 'Subject name is required';
    END IF;

    IF p_abbreviation IS NULL OR TRIM(p_abbreviation) = '' THEN
        RAISE EXCEPTION 'Subject abbreviation is required';
    END IF;

    -- Validate name length
    IF LENGTH(p_name) > 200 THEN
        RAISE EXCEPTION 'Subject name must be less than 200 characters';
    END IF;

    -- Validate abbreviation length
    IF LENGTH(p_abbreviation) > 20 THEN
        RAISE EXCEPTION 'Abbreviation must be less than 20 characters';
    END IF;

    -- Validate credits if provided
    IF p_credits IS NOT NULL AND (p_credits < 0 OR p_credits > 60) THEN
        RAISE EXCEPTION 'Credits must be between 0 and 60';
    END IF;

    -- Validate semester if provided
    IF p_semester IS NOT NULL AND (p_semester < 1 OR p_semester > 12) THEN
        RAISE EXCEPTION 'Semester must be between 1 and 12';
    END IF;

    -- Validate color format if provided (hex color)
    IF p_color IS NOT NULL AND p_color !~ '^#[0-9A-Fa-f]{6}$' THEN
        RAISE EXCEPTION 'Color must be a valid hex color (e.g., #FF5733)';
    END IF;

    -- Check for duplicate name for this user
    IF EXISTS (
        SELECT 1 FROM subjects
        WHERE user_id = v_user_id
        AND LOWER(name) = LOWER(TRIM(p_name))
    ) THEN
        RAISE EXCEPTION 'You already have a subject with this name';
    END IF;

    -- Insert the subject
    INSERT INTO subjects (
        user_id, name, abbreviation, code, credits,
        color, semester, academic_year, professor, room
    ) VALUES (
        v_user_id, TRIM(p_name), TRIM(p_abbreviation), NULLIF(TRIM(p_code), ''),
        p_credits, p_color, p_semester, NULLIF(TRIM(p_academic_year), ''),
        NULLIF(TRIM(p_professor), ''), NULLIF(TRIM(p_room), '')
    )
    RETURNING id INTO v_subject_id;

    RETURN v_subject_id;
END;
$$;

-- Update subject with validation
CREATE OR REPLACE FUNCTION update_subject(
    p_id UUID,
    p_name TEXT DEFAULT NULL,
    p_abbreviation TEXT DEFAULT NULL,
    p_code TEXT DEFAULT NULL,
    p_credits INTEGER DEFAULT NULL,
    p_color TEXT DEFAULT NULL,
    p_semester INTEGER DEFAULT NULL,
    p_academic_year TEXT DEFAULT NULL,
    p_professor TEXT DEFAULT NULL,
    p_room TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Check ownership
    IF NOT EXISTS (SELECT 1 FROM subjects WHERE id = p_id AND user_id = v_user_id) THEN
        RAISE EXCEPTION 'Subject not found or access denied';
    END IF;

    -- Validate name if provided
    IF p_name IS NOT NULL THEN
        IF TRIM(p_name) = '' THEN
            RAISE EXCEPTION 'Subject name cannot be empty';
        END IF;
        IF LENGTH(p_name) > 200 THEN
            RAISE EXCEPTION 'Subject name must be less than 200 characters';
        END IF;
        -- Check duplicate
        IF EXISTS (
            SELECT 1 FROM subjects
            WHERE user_id = v_user_id
            AND LOWER(name) = LOWER(TRIM(p_name))
            AND id != p_id
        ) THEN
            RAISE EXCEPTION 'You already have a subject with this name';
        END IF;
    END IF;

    -- Validate abbreviation if provided
    IF p_abbreviation IS NOT NULL AND LENGTH(p_abbreviation) > 20 THEN
        RAISE EXCEPTION 'Abbreviation must be less than 20 characters';
    END IF;

    -- Validate credits if provided
    IF p_credits IS NOT NULL AND (p_credits < 0 OR p_credits > 60) THEN
        RAISE EXCEPTION 'Credits must be between 0 and 60';
    END IF;

    -- Validate semester if provided
    IF p_semester IS NOT NULL AND (p_semester < 1 OR p_semester > 12) THEN
        RAISE EXCEPTION 'Semester must be between 1 and 12';
    END IF;

    -- Validate color if provided
    IF p_color IS NOT NULL AND p_color !~ '^#[0-9A-Fa-f]{6}$' THEN
        RAISE EXCEPTION 'Color must be a valid hex color';
    END IF;

    -- Update only provided fields
    UPDATE subjects SET
        name = COALESCE(NULLIF(TRIM(p_name), ''), name),
        abbreviation = COALESCE(NULLIF(TRIM(p_abbreviation), ''), abbreviation),
        code = COALESCE(NULLIF(TRIM(p_code), ''), code),
        credits = COALESCE(p_credits, credits),
        color = COALESCE(p_color, color),
        semester = COALESCE(p_semester, semester),
        academic_year = COALESCE(NULLIF(TRIM(p_academic_year), ''), academic_year),
        professor = COALESCE(NULLIF(TRIM(p_professor), ''), professor),
        room = COALESCE(NULLIF(TRIM(p_room), ''), room),
        updated_at = NOW()
    WHERE id = p_id AND user_id = v_user_id;

    RETURN TRUE;
END;
$$;

-- =====================================================
-- FOLDERS VALIDATION
-- =====================================================

-- Create folder with validation
CREATE OR REPLACE FUNCTION create_folder(
    p_subject_id UUID,
    p_name TEXT,
    p_parent_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_folder_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Validate required fields
    IF p_name IS NULL OR TRIM(p_name) = '' THEN
        RAISE EXCEPTION 'Folder name is required';
    END IF;

    IF LENGTH(p_name) > 100 THEN
        RAISE EXCEPTION 'Folder name must be less than 100 characters';
    END IF;

    -- Verify subject ownership
    IF NOT EXISTS (SELECT 1 FROM subjects WHERE id = p_subject_id AND user_id = v_user_id) THEN
        RAISE EXCEPTION 'Subject not found or access denied';
    END IF;

    -- Verify parent folder if provided
    IF p_parent_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM folders
            WHERE id = p_parent_id
            AND user_id = v_user_id
            AND subject_id = p_subject_id
        ) THEN
            RAISE EXCEPTION 'Parent folder not found or access denied';
        END IF;
    END IF;

    -- Check for duplicate name in same location
    IF EXISTS (
        SELECT 1 FROM folders
        WHERE user_id = v_user_id
        AND subject_id = p_subject_id
        AND COALESCE(parent_id, '00000000-0000-0000-0000-000000000000') = COALESCE(p_parent_id, '00000000-0000-0000-0000-000000000000')
        AND LOWER(name) = LOWER(TRIM(p_name))
    ) THEN
        RAISE EXCEPTION 'A folder with this name already exists in this location';
    END IF;

    -- Insert folder
    INSERT INTO folders (user_id, subject_id, parent_id, name)
    VALUES (v_user_id, p_subject_id, p_parent_id, TRIM(p_name))
    RETURNING id INTO v_folder_id;

    RETURN v_folder_id;
END;
$$;

-- =====================================================
-- NOTES VALIDATION
-- =====================================================

-- Create note with validation
CREATE OR REPLACE FUNCTION create_note(
    p_subject_id UUID,
    p_title TEXT,
    p_content JSONB DEFAULT NULL,
    p_folder_id UUID DEFAULT NULL,
    p_is_favorite BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_note_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Validate required fields
    IF p_title IS NULL OR TRIM(p_title) = '' THEN
        RAISE EXCEPTION 'Note title is required';
    END IF;

    IF LENGTH(p_title) > 200 THEN
        RAISE EXCEPTION 'Note title must be less than 200 characters';
    END IF;

    -- Verify subject ownership
    IF NOT EXISTS (SELECT 1 FROM subjects WHERE id = p_subject_id AND user_id = v_user_id) THEN
        RAISE EXCEPTION 'Subject not found or access denied';
    END IF;

    -- Verify folder if provided
    IF p_folder_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM folders
            WHERE id = p_folder_id
            AND user_id = v_user_id
            AND subject_id = p_subject_id
        ) THEN
            RAISE EXCEPTION 'Folder not found or access denied';
        END IF;
    END IF;

    -- Insert note
    INSERT INTO notes (user_id, subject_id, folder_id, title, content, is_favorite)
    VALUES (v_user_id, p_subject_id, p_folder_id, TRIM(p_title), COALESCE(p_content, '[]'::jsonb), p_is_favorite)
    RETURNING id INTO v_note_id;

    RETURN v_note_id;
END;
$$;

-- Update note with validation
CREATE OR REPLACE FUNCTION update_note(
    p_id UUID,
    p_title TEXT DEFAULT NULL,
    p_content JSONB DEFAULT NULL,
    p_folder_id UUID DEFAULT NULL,
    p_is_favorite BOOLEAN DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_subject_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Check ownership and get subject_id
    SELECT subject_id INTO v_subject_id
    FROM notes
    WHERE id = p_id AND user_id = v_user_id;

    IF v_subject_id IS NULL THEN
        RAISE EXCEPTION 'Note not found or access denied';
    END IF;

    -- Validate title if provided
    IF p_title IS NOT NULL THEN
        IF TRIM(p_title) = '' THEN
            RAISE EXCEPTION 'Note title cannot be empty';
        END IF;
        IF LENGTH(p_title) > 200 THEN
            RAISE EXCEPTION 'Note title must be less than 200 characters';
        END IF;
    END IF;

    -- Verify folder if changing
    IF p_folder_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM folders
            WHERE id = p_folder_id
            AND user_id = v_user_id
            AND subject_id = v_subject_id
        ) THEN
            RAISE EXCEPTION 'Folder not found or access denied';
        END IF;
    END IF;

    -- Update note
    UPDATE notes SET
        title = COALESCE(NULLIF(TRIM(p_title), ''), title),
        content = COALESCE(p_content, content),
        folder_id = CASE WHEN p_folder_id IS NOT NULL THEN p_folder_id ELSE folder_id END,
        is_favorite = COALESCE(p_is_favorite, is_favorite),
        updated_at = NOW()
    WHERE id = p_id AND user_id = v_user_id;

    RETURN TRUE;
END;
$$;

-- =====================================================
-- FILES VALIDATION (for future use)
-- =====================================================

-- Create file record with validation
CREATE OR REPLACE FUNCTION create_file(
    p_subject_id UUID,
    p_name TEXT,
    p_file_path TEXT,
    p_file_type TEXT DEFAULT NULL,
    p_file_size INTEGER DEFAULT NULL,
    p_folder_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_file_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Validate required fields
    IF p_name IS NULL OR TRIM(p_name) = '' THEN
        RAISE EXCEPTION 'File name is required';
    END IF;

    IF p_file_path IS NULL OR TRIM(p_file_path) = '' THEN
        RAISE EXCEPTION 'File path is required';
    END IF;

    IF LENGTH(p_name) > 200 THEN
        RAISE EXCEPTION 'File name must be less than 200 characters';
    END IF;

    -- Validate file size (max 100MB)
    IF p_file_size IS NOT NULL AND p_file_size > 104857600 THEN
        RAISE EXCEPTION 'File size must be less than 100MB';
    END IF;

    -- Verify subject ownership
    IF NOT EXISTS (SELECT 1 FROM subjects WHERE id = p_subject_id AND user_id = v_user_id) THEN
        RAISE EXCEPTION 'Subject not found or access denied';
    END IF;

    -- Verify folder if provided
    IF p_folder_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM folders
            WHERE id = p_folder_id
            AND user_id = v_user_id
            AND subject_id = p_subject_id
        ) THEN
            RAISE EXCEPTION 'Folder not found or access denied';
        END IF;
    END IF;

    -- Insert file
    INSERT INTO files (user_id, subject_id, folder_id, name, file_path, file_type, file_size)
    VALUES (v_user_id, p_subject_id, p_folder_id, TRIM(p_name), p_file_path, p_file_type, p_file_size)
    RETURNING id INTO v_file_id;

    RETURN v_file_id;
END;
$$;

-- =====================================================
-- GRANT EXECUTE PERMISSIONS
-- =====================================================

GRANT EXECUTE ON FUNCTION create_subject TO authenticated;
GRANT EXECUTE ON FUNCTION update_subject TO authenticated;
GRANT EXECUTE ON FUNCTION create_folder TO authenticated;
GRANT EXECUTE ON FUNCTION create_note TO authenticated;
GRANT EXECUTE ON FUNCTION update_note TO authenticated;
GRANT EXECUTE ON FUNCTION create_file TO authenticated;
