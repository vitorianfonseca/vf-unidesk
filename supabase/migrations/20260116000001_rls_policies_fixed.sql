-- VF Unidesk - Row Level Security Policies (FIXED)
-- Created: 2026-01-16
-- Description: Security policies to ensure users can only access their own data

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- DROP OLD FUNCTIONS (if they exist)
-- =====================================================

DROP FUNCTION IF EXISTS get_user_role(uuid);
DROP FUNCTION IF EXISTS has_role(uuid, app_role);

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Get current user's role
CREATE FUNCTION get_user_role(user_uuid UUID)
RETURNS app_role AS $$
BEGIN
    RETURN (
        SELECT role FROM user_roles
        WHERE user_id = user_uuid
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user has specific role
CREATE FUNCTION has_role(user_uuid UUID, check_role app_role)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = user_uuid AND role = check_role
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- DROP OLD POLICIES (if they exist)
-- =====================================================

-- Profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

-- User roles
DROP POLICY IF EXISTS "Users can view own roles" ON user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON user_roles;

-- Institutions
DROP POLICY IF EXISTS "Anyone can view institutions" ON institutions;
DROP POLICY IF EXISTS "Admins can modify institutions" ON institutions;

-- Courses
DROP POLICY IF EXISTS "Anyone can view courses" ON courses;
DROP POLICY IF EXISTS "Admins can modify courses" ON courses;

-- Course plans
DROP POLICY IF EXISTS "Anyone can view course plans" ON course_plans;
DROP POLICY IF EXISTS "Admins can modify course plans" ON course_plans;

-- Subjects
DROP POLICY IF EXISTS "Users can view own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can create own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can update own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can delete own subjects" ON subjects;

-- Grades
DROP POLICY IF EXISTS "Users can view own grades" ON grades;
DROP POLICY IF EXISTS "Users can create own grades" ON grades;
DROP POLICY IF EXISTS "Users can update own grades" ON grades;
DROP POLICY IF EXISTS "Users can delete own grades" ON grades;

-- Exams
DROP POLICY IF EXISTS "Users can view own exams" ON exams;
DROP POLICY IF EXISTS "Users can create own exams" ON exams;
DROP POLICY IF EXISTS "Users can update own exams" ON exams;
DROP POLICY IF EXISTS "Users can delete own exams" ON exams;

-- Assignments
DROP POLICY IF EXISTS "Users can view own assignments" ON assignments;
DROP POLICY IF EXISTS "Users can create own assignments" ON assignments;
DROP POLICY IF EXISTS "Users can update own assignments" ON assignments;
DROP POLICY IF EXISTS "Users can delete own assignments" ON assignments;

-- Attendance
DROP POLICY IF EXISTS "Users can view own attendance" ON attendance;
DROP POLICY IF EXISTS "Users can create own attendance" ON attendance;
DROP POLICY IF EXISTS "Users can update own attendance" ON attendance;
DROP POLICY IF EXISTS "Users can delete own attendance" ON attendance;

-- Academic events
DROP POLICY IF EXISTS "Users can view own events" ON academic_events;
DROP POLICY IF EXISTS "Users can create own events" ON academic_events;
DROP POLICY IF EXISTS "Users can update own events" ON academic_events;
DROP POLICY IF EXISTS "Users can delete own events" ON academic_events;

-- Folders
DROP POLICY IF EXISTS "Users can view own folders" ON folders;
DROP POLICY IF EXISTS "Users can create own folders" ON folders;
DROP POLICY IF EXISTS "Users can update own folders" ON folders;
DROP POLICY IF EXISTS "Users can delete own folders" ON folders;

-- Files
DROP POLICY IF EXISTS "Users can view own files" ON files;
DROP POLICY IF EXISTS "Users can create own files" ON files;
DROP POLICY IF EXISTS "Users can update own files" ON files;
DROP POLICY IF EXISTS "Users can delete own files" ON files;

-- Notes
DROP POLICY IF EXISTS "Users can view own notes" ON notes;
DROP POLICY IF EXISTS "Users can create own notes" ON notes;
DROP POLICY IF EXISTS "Users can update own notes" ON notes;
DROP POLICY IF EXISTS "Users can delete own notes" ON notes;

-- =====================================================
-- PROFILES POLICIES
-- =====================================================

CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- USER ROLES POLICIES
-- =====================================================

CREATE POLICY "Users can view own roles"
    ON user_roles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles"
    ON user_roles FOR ALL
    USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- INSTITUTIONS POLICIES (Public Read)
-- =====================================================

CREATE POLICY "Anyone can view institutions"
    ON institutions FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can modify institutions"
    ON institutions FOR ALL
    USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- COURSES POLICIES (Public Read)
-- =====================================================

CREATE POLICY "Anyone can view courses"
    ON courses FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can modify courses"
    ON courses FOR ALL
    USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- COURSE PLANS POLICIES (Public Read)
-- =====================================================

CREATE POLICY "Anyone can view course plans"
    ON course_plans FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can modify course plans"
    ON course_plans FOR ALL
    USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- SUBJECTS POLICIES
-- =====================================================

CREATE POLICY "Users can view own subjects"
    ON subjects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own subjects"
    ON subjects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subjects"
    ON subjects FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own subjects"
    ON subjects FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- GRADES POLICIES
-- =====================================================

CREATE POLICY "Users can view own grades"
    ON grades FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own grades"
    ON grades FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own grades"
    ON grades FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own grades"
    ON grades FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- EXAMS POLICIES
-- =====================================================

CREATE POLICY "Users can view own exams"
    ON exams FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own exams"
    ON exams FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exams"
    ON exams FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own exams"
    ON exams FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- ASSIGNMENTS POLICIES
-- =====================================================

CREATE POLICY "Users can view own assignments"
    ON assignments FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own assignments"
    ON assignments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assignments"
    ON assignments FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own assignments"
    ON assignments FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- ATTENDANCE POLICIES
-- =====================================================

CREATE POLICY "Users can view own attendance"
    ON attendance FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own attendance"
    ON attendance FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own attendance"
    ON attendance FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own attendance"
    ON attendance FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- ACADEMIC EVENTS POLICIES
-- =====================================================

CREATE POLICY "Users can view own events"
    ON academic_events FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own events"
    ON academic_events FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own events"
    ON academic_events FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own events"
    ON academic_events FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- FOLDERS POLICIES
-- =====================================================

CREATE POLICY "Users can view own folders"
    ON folders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own folders"
    ON folders FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own folders"
    ON folders FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own folders"
    ON folders FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- FILES POLICIES
-- =====================================================

CREATE POLICY "Users can view own files"
    ON files FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own files"
    ON files FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own files"
    ON files FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own files"
    ON files FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- NOTES POLICIES
-- =====================================================

CREATE POLICY "Users can view own notes"
    ON notes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own notes"
    ON notes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notes"
    ON notes FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
    ON notes FOR DELETE
    USING (auth.uid() = user_id);
