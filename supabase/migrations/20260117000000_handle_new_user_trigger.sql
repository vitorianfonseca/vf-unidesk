-- Handle New User Trigger
-- Created: 2026-01-17
-- Description: Automatically creates a profile when a new user signs up
-- Captures name from Google OAuth metadata or email signup data

-- =====================================================
-- DROP EXISTING TRIGGER AND FUNCTION (if exists)
-- =====================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- =====================================================
-- CREATE FUNCTION TO HANDLE NEW USER
-- =====================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  _first_name TEXT;
  _last_name TEXT;
  _full_name TEXT;
  _avatar_url TEXT;
BEGIN
  -- Try to get name from user metadata (works for both email signup and OAuth)
  -- For Google OAuth: full_name, given_name, family_name are in raw_user_meta_data
  -- For email signup: first_name, last_name are passed via options.data

  _first_name := COALESCE(
    NEW.raw_user_meta_data->>'first_name',      -- Email signup
    NEW.raw_user_meta_data->>'given_name',      -- Google OAuth
    NULL
  );

  _last_name := COALESCE(
    NEW.raw_user_meta_data->>'last_name',       -- Email signup
    NEW.raw_user_meta_data->>'family_name',     -- Google OAuth
    NULL
  );

  -- If we don't have first/last name but have full_name, try to split it
  IF _first_name IS NULL AND _last_name IS NULL THEN
    _full_name := NEW.raw_user_meta_data->>'full_name';
    IF _full_name IS NOT NULL THEN
      -- Split full name by first space
      _first_name := SPLIT_PART(_full_name, ' ', 1);
      _last_name := NULLIF(TRIM(SUBSTRING(_full_name FROM POSITION(' ' IN _full_name) + 1)), '');
    END IF;
  END IF;

  -- Get avatar URL from Google OAuth if available
  _avatar_url := NEW.raw_user_meta_data->>'avatar_url';
  IF _avatar_url IS NULL THEN
    _avatar_url := NEW.raw_user_meta_data->>'picture';
  END IF;

  -- Insert the new profile
  INSERT INTO public.profiles (
    user_id,
    first_name,
    last_name,
    avatar_url,
    email_notifications,
    push_notifications,
    language,
    theme,
    onboarding_completed
  ) VALUES (
    NEW.id,
    _first_name,
    _last_name,
    _avatar_url,
    true,
    false,
    'pt',
    'system',
    false
  );

  -- Also create default user role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- CREATE TRIGGER
-- =====================================================

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON FUNCTION handle_new_user() IS 'Automatically creates a profile and user role when a new user signs up. Extracts name from OAuth metadata (Google) or signup data (email).';
