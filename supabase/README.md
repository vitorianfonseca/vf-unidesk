# VF Unidesk - Supabase Database Documentation

## Overview

This directory contains database migrations and documentation for the VF Unidesk academic management platform.

## Database Structure

### Core Tables

#### User Management
- **profiles** - Extended user profile information
- **user_roles** - User role assignments (admin/user)

#### Academic Data (Public Read)
- **institutions** - Universities and schools
- **courses** - Degree programs
- **course_plans** - Curriculum structure

#### User Data (Private)
- **subjects** - User's enrolled courses
- **grades** - Grade tracking
- **exams** - Exam calendar
- **assignments** - Homework and tasks
- **attendance** - Attendance tracking
- **academic_events** - Schedule and calendar events

#### Content Management
- **folders** - File/note organization
- **files** - Uploaded documents
- **notes** - Rich text notes (BlockNote format)

## Migrations

Migrations are stored in `migrations/` directory with timestamps:

1. **20260116000000_initial_schema.sql** - Initial database schema
   - Creates all tables
   - Creates indexes
   - Creates triggers for updated_at

2. **20260116000001_rls_policies.sql** - Row Level Security
   - Enables RLS on all tables
   - Creates security policies
   - Creates helper functions

## Running Migrations

### Option 1: Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

### Option 2: Manual via SQL Editor

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `20260116000000_initial_schema.sql`
3. Run the query
4. Copy contents of `20260116000001_rls_policies.sql`
5. Run the query

### Option 3: psql Command Line

```bash
# Set environment variables
export SUPABASE_DB_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"

# Run migrations
psql $SUPABASE_DB_URL -f supabase/migrations/20260116000000_initial_schema.sql
psql $SUPABASE_DB_URL -f supabase/migrations/20260116000001_rls_policies.sql
```

## Security

### Row Level Security (RLS)

All tables have RLS enabled with the following policies:

- **User Data**: Users can only access their own data
- **Public Data**: Institutions, courses, and course plans are readable by all authenticated users
- **Admin Access**: Admins can manage all data

### Helper Functions

- `get_user_role(user_uuid)` - Returns user's role
- `has_role(user_uuid, role)` - Checks if user has specific role

## Storage

### Bucket: user-files

Configure storage policies in Supabase Dashboard:

```sql
-- Users can only access their own folder
CREATE POLICY "Users can access own files"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text);
```

## Indexes

All foreign keys and frequently queried columns have indexes for optimal performance:

- User ID columns (all user data tables)
- Date columns (exams, assignments, attendance)
- Subject ID columns (all subject-related tables)
- Status columns (assignments)

## Data Types

### JSONB Fields

- **subjects.schedule** - Class schedule
  ```json
  [
    {"day": "monday", "start": "09:00", "end": "11:00", "room": "A101"},
    {"day": "wednesday", "start": "14:00", "end": "16:00", "room": "B203"}
  ]
  ```

- **notes.content** - BlockNote editor content (follows BlockNote schema)

### Enums

- **app_role**: `'admin'`, `'user'`
- **event_type**: `'exam'`, `'assignment'`, `'class'`, `'other'`

## Triggers

All tables with `updated_at` column have triggers that automatically update the timestamp on row modification.

## Best Practices

1. **Always use RLS** - Never bypass RLS policies
2. **Use transactions** - For multi-table operations
3. **Validate input** - Use Supabase RPC functions for complex validation
4. **Index wisely** - Add indexes for frequently queried columns
5. **Backup regularly** - Use Supabase automated backups

## Type Generation

Generate TypeScript types from the database:

```bash
# Install Supabase CLI
npm install -g supabase

# Generate types
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

## Troubleshooting

### Migration Failed

1. Check Supabase logs in Dashboard → Database → Logs
2. Verify your database connection
3. Ensure migrations run in order (by timestamp)

### RLS Blocking Queries

1. Check if user is authenticated (`auth.uid()` returns null for anonymous)
2. Verify RLS policies match your use case
3. Use `SELECT * FROM profiles` in SQL editor with "Run as authenticated user"

### Slow Queries

1. Check query plan: `EXPLAIN ANALYZE SELECT ...`
2. Verify indexes exist on queried columns
3. Consider materialized views for complex queries

## Support

For issues or questions:
- Supabase Docs: https://supabase.com/docs
- GitHub Issues: https://github.com/vitorianfonseca/vf-unidesk-main/issues
