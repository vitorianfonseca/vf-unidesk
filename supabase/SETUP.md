# VF Unidesk - Quick Database Setup Guide

## Prerequisites

1. ✅ Supabase project created
2. ✅ Google OAuth enabled
3. ✅ Project credentials in `.env`

## Step-by-Step Setup

### 1. Get Your Database URL

Go to Supabase Dashboard → Project Settings → Database

Copy the **Connection string** (URI format)

### 2. Run Migrations

#### Option A: Via Supabase Dashboard (Easiest)

1. Go to **SQL Editor** in Supabase Dashboard
2. Create a new query
3. Copy the contents of `migrations/20260116000000_initial_schema.sql`
4. Click **Run**
5. Wait for "Success"
6. Create another new query
7. Copy the contents of `migrations/20260116000001_rls_policies_fixed.sql` (**use the FIXED version!**)
8. Click **Run**
9. ✅ Done!

#### Option B: Via Supabase CLI

```bash
# Install CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref peiciicifsxleygwxutj

# Push migrations
supabase db push
```

#### Option C: Via psql

```bash
# Get your connection string from Supabase Dashboard
export DB_URL="postgresql://postgres:[PASSWORD]@db.peiciicifsxleygwxutj.supabase.co:5432/postgres"

# Run migrations
psql $DB_URL -f supabase/migrations/20260116000000_initial_schema.sql
psql $DB_URL -f supabase/migrations/20260116000001_rls_policies.sql
```

### 3. Configure Storage Bucket

1. Go to **Storage** in Supabase Dashboard
2. Create new bucket: `user-files`
3. Make it **Private**
4. Go to **Policies** tab
5. Add this policy:

```sql
CREATE POLICY "Users can access own files"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'user-files' AND 
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### 4. Verify Setup

Run this query in SQL Editor:

```sql
-- Check if all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see:
- academic_events
- assignments
- attendance
- course_plans
- courses
- exams
- files
- folders
- grades
- institutions
- notes
- profiles
- subjects
- user_roles

### 5. Test RLS Policies

Create a test query:

```sql
-- This should return empty (no data yet)
SELECT * FROM profiles WHERE user_id = auth.uid();
```

### 6. Generate TypeScript Types (Optional)

```bash
# Install Supabase CLI if not already
npm install -g supabase

# Generate types
supabase gen types typescript --project-id peiciicifsxleygwxutj > src/integrations/supabase/types.ts
```

## Common Issues

### "relation already exists"

This means the table already exists. Either:
- Drop the existing table: `DROP TABLE table_name CASCADE;`
- Or skip that part of the migration

### "permission denied"

Make sure you're using the correct connection string with full permissions.

### RLS blocking queries

1. Make sure user is authenticated
2. Check policies match your use case
3. For testing, temporarily disable RLS: `ALTER TABLE table_name DISABLE ROW LEVEL SECURITY;` (re-enable after!)

## Next Steps

After setup:
1. ✅ Test auth flow (login/signup)
2. ✅ Create your first subject
3. ✅ Upload a file
4. ✅ Create a note

## Rollback (if needed)

To undo migrations:

```sql
-- Drop all tables (CAREFUL!)
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS files CASCADE;
DROP TABLE IF EXISTS folders CASCADE;
DROP TABLE IF EXISTS academic_events CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS exams CASCADE;
DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS course_plans CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF NOT EXISTS profiles CASCADE;
DROP TYPE IF EXISTS event_type CASCADE;
DROP TYPE IF EXISTS app_role CASCADE;
```
