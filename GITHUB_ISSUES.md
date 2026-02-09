# 🎯 GitHub Issues - VF UNIDESK Cleanup & Improvement

**Instruções:** Copiar cada issue abaixo e criar manualmente no GitHub, ou usar GitHub CLI.

---

## Labels a Criar no GitHub

Adiciona estas labels que faltam (além das existentes):

| Label | Cor | Descrição |
|-------|-----|-----------|
| `critical` | `#B60205` (vermelho escuro) | Blocker para produção |
| `high-priority` | `#FF6B6B` (vermelho claro) | Importante, fazer logo |
| `medium-priority` | `#FFA500` (laranja) | Fazer quando possível |
| `low-priority` | `#0E8A16` (verde) | Nice to have |
| `cleanup` | `#FBCA04` (amarelo) | Remover código/ficheiros |
| `security` | `#D73A4A` (vermelho) | Problemas de segurança |
| `refactor` | `#5319E7` (roxo) | Melhorar código existente |
| `database` | `#0075CA` (azul) | Trabalho relacionado com DB |
| `dependencies` | `#D4C5F9` (lilás) | node_modules/package.json |
| `testing` | `#BFD4F2` (azul claro) | Setup de testes |

**Labels existentes a usar:**
- `bug` - Something isn't working
- `documentation` - Improvements or additions to documentation
- `enhancement` - New feature or request

---

## 🔴 CRITICAL PRIORITY

### Issue #0: Fix Critical Performance Issues (UI Lag/Stuttering)

**Title:** Fix Critical Performance Issues Causing UI Lag and Stuttering

**Labels:** `critical`, `performance`, `bug`

**Description:**
## Problem
The application has severe performance issues causing lag and stuttering throughout the UI. Analysis identified 8 critical bottlenecks:

1. **Schedule.tsx:** Expensive re-computations on every render (lines 47-93)
2. **WeekView.tsx:** 110 filter operations per render (lines 92-201)
3. **MonthView.tsx:** 126 filter operations per render (lines 65-138)
4. **SubjectDetail.tsx:** 30+ useState calls + zero memoization (lines 85-176, 1230-1502)
5. **Schedule.tsx:** `weekDays` not memoized, breaking useCallback (line 114)
6. **ExamsTable.tsx:** O(n) linear searches for every exam (lines 27-29)
7. **DashboardLayout.tsx:** Inline handlers prevent memoization (lines 26-34)
8. **BlockNoteEditor.tsx:** Heavy operations on every keystroke (lines 99-169)

## Impact
- WeekView: 110 filters × N events per render
- MonthView: 126 filters × N events per render
- SubjectDetail: Entire component tree re-renders on any state change
- Typing lag in editor with large documents
- Overall: 5-10x slower than necessary

## Detailed Analysis
See `PERFORMANCE_ANALYSIS.md` for complete breakdown with code examples.

## Solution - Sprint 1 (Critical)

### 1. Optimize Schedule.tsx
```typescript
// Separate memoizations
const examEvents = useMemo(() => { /* ... */ }, [exams, subjects, language]);
const assignmentEvents = useMemo(() => { /* ... */ }, [assignments, subjects]);
const syncedEvents = useMemo(() =>
  [...events, ...examEvents, ...assignmentEvents],
  [events, examEvents, assignmentEvents]
);

// Memoize weekDays
const weekDays = useMemo(() =>
  Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)),
  [weekStart]
);
```

### 2. Optimize WeekView.tsx
```typescript
// Pre-compute event positions
const eventsByPosition = useMemo(() => {
  const map = new Map<string, AcademicEvent[]>();
  syncedEvents.forEach(event => {
    const key = `${dayIndex}-${time}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(event);
  });
  return map;
}, [syncedEvents]);

// Use Map lookups instead of filters
const getEventsAt = (dayIndex: number, time: string) =>
  eventsByPosition.get(`${dayIndex}-${time}`) || [];
```

### 3. Optimize MonthView.tsx
```typescript
// Pre-group events by day
const eventsByDay = useMemo(() => {
  const map = new Map<string, AcademicEvent[]>();
  syncedEvents.forEach(event => {
    if (event.start) {
      const dateKey = format(parseISO(event.start), 'yyyy-MM-dd');
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(event);
    }
  });
  return map;
}, [syncedEvents]);
```

### 4. Add React.memo to SubjectDetail.tsx
```typescript
const NoteItem = React.memo(({ note, isSelected, onSelect, onDelete }) => {
  // ...
});

const FolderItem = React.memo(({ folder, depth, onFileSelect }) => {
  // ...
});

const ResourceFolderItem = React.memo(({ folder, depth, onAddFile }) => {
  // ...
});
```

### 5. Optimize ExamsTable.tsx
```typescript
// Use Map for O(1) lookups
const subjectsMap = useMemo(() =>
  new Map(subjects.map(s => [s.id, s])),
  [subjects]
);

const getSubject = (id: string | null) =>
  id ? subjectsMap.get(id) : undefined;
```

### 6. Fix DashboardLayout.tsx handlers
```typescript
const handleToggle = useCallback(() => {
  const newValue = !sidebarCollapsed;
  localStorage.setItem("sidebarCollapsed", String(newValue));
  setSidebarCollapsed(newValue);
}, [sidebarCollapsed]);

const handleWidthChange = useCallback((width: number) => {
  localStorage.setItem("sidebarWidth", String(width));
  setSidebarWidth(width);
}, []);
```

## Files to Modify
- `src/pages/Schedule.tsx`
- `src/components/schedule/WeekView.tsx`
- `src/components/schedule/MonthView.tsx`
- `src/pages/SubjectDetail.tsx`
- `src/components/dashboard/ExamsTable.tsx`
- `src/components/layout/DashboardLayout.tsx`

## Time Estimate
2-4 hours for all critical optimizations

## Success Criteria
- WeekView: 0 filters per render (Map lookups only)
- MonthView: 0 filters per render (Map lookups only)
- SubjectDetail: Only changed items re-render
- Schedule: Only changed memos recalculate
- 5-10x overall performance improvement

## Testing
Use React DevTools Profiler to verify:
1. Reduced render times
2. Fewer re-renders
3. Stable component identities

---

### Issue #1: Enable Strict TypeScript Configuration

**Title:** Enable Strict TypeScript Configuration

**Labels:** `critical`, `refactor`

**Description:**
## Problem
TypeScript is configured with very weak type checking, losing 70% of TypeScript's benefits:
- `noImplicitAny: false` - Allows implicit any types
- `strictNullChecks: false` - Doesn't validate null/undefined
- `noUnusedLocals: false` - Allows unused variables
- `noUnusedParameters: false` - Allows unused parameters

## Solution
1. Update `tsconfig.json`:
```json
{
  "compilerOptions": {
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

2. Fix type errors that appear (estimated 20-30 errors)
3. Run `npm run build` to verify

## Files likely to need fixes
- `src/hooks/useAuth.tsx`
- `src/services/*.ts`
- `src/pages/Schedule.tsx`

## Time Estimate
30 min config + 1-2h fixes

## Success Criteria
- All TypeScript strict flags enabled
- No compilation errors
- Build succeeds

---

### Issue #2: Remove Sensitive Information from Console Logs

**Title:** Remove Sensitive Information from Console Logs

**Labels:** `critical`, `security`, `bug`

**Description:**
## Security Issue
Auth flow exposes sensitive user information to browser console:

```typescript
// src/hooks/useAuth.tsx
console.log('[Auth] Tentando login:', email);  // ❌ Exposes email
console.log('[Auth] Login bem-sucedido para', email);  // ❌ Exposes email
console.log('[Auth] Erro no login:', error);  // ❌ May expose error details
```

## Impact
- User emails visible in browser DevTools
- Potential credential exposure
- Privacy violation

## Solution
1. Remove all `console.log` statements from `src/hooks/useAuth.tsx`
2. For production debugging, implement proper logging:
   - Option A: Silent in production
   - Option B: Use Sentry/LogRocket (separate issue)

## Time Estimate
15 minutes

## Success Criteria
- No console.log statements in auth flow
- No sensitive data logged to browser console

---

### Issue #3: Protect .env File from Version Control

**Title:** Protect .env File from Version Control

**Labels:** `critical`, `security`

**Description:**
## Security Issue
`.env` file is tracked in git (visible in `git status`), exposing:
- Supabase API keys
- Database credentials
- OAuth secrets

## Solution

1. Add `.env` to `.gitignore`:
```bash
# .gitignore
.env
.env.local
.env.*.local
```

2. Create `.env.example` template:
```bash
# .env.example
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

3. Remove from git history:
```bash
git rm --cached .env
git add .gitignore .env.example
git commit -m "security: remove .env from version control"
```

4. Update README with setup instructions

## Time Estimate
5 minutes

## Success Criteria
- `.env` not tracked in git
- `.env.example` exists with template
- README documents env setup

---

### Issue #4: Fix ESLint Configuration to Catch Dead Code

**Title:** Fix ESLint Configuration to Catch Dead Code

**Labels:** `critical`, `refactor`

**Description:**
## Problem
ESLint is configured to ignore common code quality issues:

```javascript
// eslint.config.js
rules: {
  "@typescript-eslint/no-unused-vars": "off",  // ❌ Allows dead code
}
```

This allows:
- Unused imports to accumulate
- Dead code to remain in codebase
- Unused variables/functions

## Solution
Update `eslint.config.js`:
```javascript
rules: {
  "@typescript-eslint/no-unused-vars": "warn",
  "@typescript-eslint/no-explicit-any": "warn",
}
```

## Time Estimate
10 minutes

## Success Criteria
- ESLint warns on unused variables
- ESLint warns on explicit `any` types
- No breaking changes (warnings only)

---

## 🟠 HIGH PRIORITY

### Issue #5: Delete Unused Test Pages

**Title:** Delete Unused Test Pages

**Labels:** `high-priority`, `cleanup`

**Description:**
## Files to Delete
- `src/pages/SubjectsTest.tsx` - Test page, not in routing
- `src/pages/SubjectsSimple.tsx` - Setup instructions, not integrated

## Verification
These pages are NOT referenced in `src/App.tsx` routing.

## Commands
```bash
rm src/pages/SubjectsTest.tsx
rm src/pages/SubjectsSimple.tsx
```

## Time Estimate
2 minutes

## Success Criteria
- Files deleted
- `npm run build` succeeds
- No broken imports

---

### Issue #6: Delete Unused UI Components

**Title:** Delete Unused UI Components

**Labels:** `high-priority`, `cleanup`

**Description:**
## Problem
7 shadcn-ui components are imported but never used, adding ~50KB to bundle.

## Files to Delete
```bash
src/components/ui/form.tsx
src/components/ui/carousel.tsx
src/components/ui/context-menu.tsx
src/components/ui/breadcrumb.tsx
src/components/ui/pagination.tsx
src/components/ui/menubar.tsx
src/components/ui/navigation-menu.tsx
```

## Verification
None of these components are imported anywhere in the codebase.

## Commands
```bash
rm src/components/ui/form.tsx
rm src/components/ui/carousel.tsx
rm src/components/ui/context-menu.tsx
rm src/components/ui/breadcrumb.tsx
rm src/components/ui/pagination.tsx
rm src/components/ui/menubar.tsx
rm src/components/ui/navigation-menu.tsx
```

## Time Estimate
5 minutes

## Success Criteria
- Components deleted
- `npm run build` succeeds
- Bundle size reduced

---

### Issue #7: Remove Unused NPM Dependencies

**Title:** Remove Unused NPM Dependencies

**Labels:** `high-priority`, `dependencies`, `cleanup`

**Description:**
## Problem
Several dependencies are installed but never imported, wasting ~500MB in node_modules.

## Decision Required
**Are you implementing real-time collaborative editing with BlockNote?**

### If NO (recommended for MVP):
```bash
npm uninstall yjs y-websocket y-protocols
npm uninstall embla-carousel-react
npm uninstall --save-dev lovable-tagger
```

### If YES:
Keep `yjs`, `y-websocket`, `y-protocols` and document usage in README.

## Unused Dependencies
- `yjs` - CRDT library (not imported)
- `y-websocket` - WebSocket sync (not imported)
- `y-protocols` - Collaboration protocols (not imported)
- `embla-carousel-react` - Only used in deleted carousel.tsx
- `lovable-tagger` - Proprietary AI tool (dev dependency)

## Time Estimate
10 minutes

## Success Criteria
- Unused packages removed
- `package-lock.json` updated
- `npm run build` succeeds
- ~500MB saved in node_modules

---

### Issue #8: Clean Up package.json Scripts

**Title:** Clean Up package.json Scripts

**Labels:** `high-priority`, `cleanup`

**Description:**
## Problem
`package.json` references a non-existent database import script.

## File to Fix
`package.json` line 14:
```json
"import": "psql -f db/import_staging_to_final.sql"
```

## Reason
The `db/` directory doesn't exist anymore.

## Solution
Remove the `"import"` script from `package.json`.

## Time Estimate
2 minutes

## Success Criteria
- Script removed from package.json
- No broken npm commands

---

### Issue #9: Delete Empty and Duplicate Files

**Title:** Delete Empty and Duplicate Files

**Labels:** `high-priority`, `cleanup`

**Description:**
## Files to Delete

1. **Empty file:**
   - `staging_course_plans_seed.csv` (0 bytes, not referenced)

2. **Duplicate script:**
   - `scripts/assign-admin.js` (keep `.mjs` version only)

## Commands
```bash
rm staging_course_plans_seed.csv
rm scripts/assign-admin.js
```

## Time Estimate
2 minutes

## Success Criteria
- Files deleted
- `.mjs` script still works
- Cleaner repository

---

## 🟡 MEDIUM PRIORITY

### Issue #10: Add List Virtualization for Large Datasets

**Title:** Add List Virtualization to Prevent Performance Degradation with Large Datasets

**Labels:** `medium-priority`, `performance`, `enhancement`

**Description:**
## Problem
Large lists (notes, files, events) render ALL items at once, causing performance degradation:
- 100+ notes in SubjectDetail: All render simultaneously
- Deep folder trees: Entire tree in DOM
- Calendar month view: All 42 days with events

## Impact
- Performance degrades linearly with data size
- Heavy DOM with 1000+ elements
- Scroll lag with many items

## Solution

### 1. Install virtualization library
```bash
npm install @tanstack/react-virtual
```

### 2. Virtualize notes list in SubjectDetail.tsx
```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

const notesVirtualizer = useVirtualizer({
  count: notes.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 80,
  overscan: 5,
});

return (
  <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
    <div style={{ height: `${notesVirtualizer.getTotalSize()}px` }}>
      {notesVirtualizer.getVirtualItems().map(virtualItem => {
        const note = notes[virtualItem.index];
        return (
          <div
            key={note.id}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <NoteItem note={note} />
          </div>
        );
      })}
    </div>
  </div>
);
```

### 3. Virtualize resource folder tree
- Use react-virtual for flat list representation
- Or use react-virtualized-tree for tree structure

### 4. Consider virtualization for calendar views
- Month view: Virtualize days if showing multiple months
- Week view: Already efficient with fixed slots

## Files to Modify
- `src/pages/SubjectDetail.tsx` (notes list, lines 709-772)
- `src/pages/SubjectDetail.tsx` (resource tree, lines 876-911)
- Potentially `src/components/schedule/MonthView.tsx`

## Time Estimate
2-3 hours

## Success Criteria
- Notes list: Only visible items in DOM
- Folder tree: Only visible items in DOM
- Smooth scrolling with 1000+ items
- 5-10x improvement with large datasets

## Testing
1. Create 500+ test notes
2. Verify only ~20 items in DOM (visible + overscan)
3. Measure scroll performance
4. Check memory usage

---

### Issue #11: Supabase Database Fresh Setup

**Title:** Supabase Database Fresh Setup

**Labels:** `medium-priority`, `database`, `enhancement`

**Description:**
## Objective
Set up clean Supabase database from scratch with proper migrations and security.

## Current State
- Supabase project created ✅
- Google OAuth enabled ✅
- No database schema yet ❌

## Tasks

### 1. Create Migration Directory
```bash
mkdir -p supabase/migrations
```

### 2. Create Initial Schema
File: `supabase/migrations/001_initial_schema.sql`

Tables needed:
- `profiles` (user data)
- `institutions` (universities)
- `courses` (degree programs)
- `course_plans` (curriculum)
- `subjects` (user's enrolled courses)
- `grades`, `exams`, `assignments`, `attendance`
- `files`, `folders`, `notes`

### 3. Setup Row Level Security (RLS)
- Enable RLS on all tables
- Create policies for user isolation
- Allow public read for institutions/courses

### 4. Create Indexes
- Foreign keys
- Frequently queried columns
- user_id columns

### 5. Documentation
Create `supabase/README.md` documenting:
- Schema design
- Migration process
- RLS policies
- Backup strategy

## Time Estimate
2-3 hours

## Success Criteria
- Migrations run successfully
- RLS policies tested
- Auth flow works
- Documentation complete

---

### Issue #11: Add Basic Testing Setup

**Title:** Add Basic Testing Setup with Vitest

**Labels:** `medium-priority`, `testing`, `enhancement`

**Description:**
## Problem
No tests exist in the codebase. Critical paths (auth, data operations) are untested.

## Solution

### 1. Install Dependencies
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

### 2. Create Vitest Config
File: `vitest.config.ts`

### 3. Add Test Scripts
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  }
}
```

### 4. Write Initial Tests
Priority tests:
1. `src/hooks/useAuth.test.tsx` - Login/logout flow
2. `src/services/subjects.service.test.ts` - CRUD operations
3. `src/hooks/useProfile.test.tsx` - Profile loading
4. `src/pages/Dashboard.test.tsx` - Renders without crash
5. `src/pages/Auth.test.tsx` - Form validation

## Time Estimate
1-2 hours

## Target Coverage
30% initial coverage (increase over time to 70%)

## Success Criteria
- Vitest configured
- 5 test files created
- All tests passing
- CI can run tests

---

### Issue #12: Break Down Large Components into Smaller Modules

**Title:** Break Down Large Components into Smaller Modules

**Labels:** `medium-priority`, `refactor`

**Description:**
## Problem
3 components are too large (>600 lines), making them hard to maintain and test.

## Components to Refactor

### 1. Schedule.tsx (1,092 lines)
**Split into:**
- `ScheduleCalendar.tsx` - Grid view component
- `EventModal.tsx` - Event details modal
- `EventForm.tsx` - Add/edit event form
- `ScheduleFilters.tsx` - Filter controls
- `Schedule.tsx` - Main orchestrator (<200 lines)

### 2. Sidebar.tsx (637 lines)
**Split into:**
- `NavSection.tsx` - Section with title + items
- `NavItem.tsx` - Single navigation item
- `UserMenu.tsx` - User avatar + dropdown menu
- `Sidebar.tsx` - Main layout (<200 lines)

### 3. SubjectDetail.tsx (631 lines)
**Split into:**
- `SubjectHeader.tsx` - Title, actions, metadata
- `SubjectFiles.tsx` - File list component
- `SubjectNotes.tsx` - Notes editor section
- `SubjectDetail.tsx` - Main container (<200 lines)

## Time Estimate
3-4 hours total

## Success Criteria
- Each component <300 lines
- All functionality preserved
- No bugs introduced
- Easier to test

---

### Issue #13: Implement Server-Side Validation

**Title:** Implement Server-Side Validation with Supabase RPC

**Labels:** `medium-priority`, `database`, `security`

**Description:**
## Problem
Only client-side validation exists (Zod forms). Backend doesn't validate inputs.

## Security Risk
- Malicious users can bypass client validation
- Invalid data could enter database
- No audit trail of rejected requests

## Solution
Create Supabase RPC (Remote Procedure Call) functions with validation.

### Example: Subject Creation
```sql
CREATE OR REPLACE FUNCTION create_subject(
  p_name TEXT,
  p_code TEXT,
  p_credits INT
) RETURNS subjects AS $$
BEGIN
  -- Validation
  IF p_name IS NULL OR length(p_name) < 3 THEN
    RAISE EXCEPTION 'Subject name must be at least 3 characters';
  END IF;

  IF p_credits < 1 OR p_credits > 30 THEN
    RAISE EXCEPTION 'Credits must be between 1 and 30';
  END IF;

  -- Insert
  INSERT INTO subjects (name, code, credits, user_id)
  VALUES (p_name, p_code, p_credits, auth.uid())
  RETURNING *;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Functions to Create
1. `create_subject()`
2. `update_subject()`
3. `create_note()`
4. `upload_file()` with file type/size validation

## Time Estimate
2-3 hours

## Success Criteria
- RPC functions created
- Validation logic implemented
- Frontend updated to use RPCs
- Error messages user-friendly

---

### Issue #14: Add Error Boundaries Per Section

**Title:** Add Error Boundaries Per Application Section

**Labels:** `medium-priority`, `refactor`, `enhancement`

**Description:**
## Problem
Only 1 error boundary exists at app root. If any component crashes, entire app crashes.

## Solution
Add granular error boundaries for better UX.

### 1. Create SectionErrorBoundary Component
```tsx
// src/components/error/SectionErrorBoundary.tsx
export function SectionErrorBoundary({
  children,
  fallback,
  section
}: Props) {
  // Error boundary logic
}
```

### 2. Wrap Major Sections
- Dashboard
- Subjects
- Schedule
- Library
- Settings
- Admin

### Example Usage
```tsx
<SectionErrorBoundary
  section="Schedule"
  fallback={<ErrorFallback />}
>
  <Schedule />
</SectionErrorBoundary>
```

## Time Estimate
1 hour

## Success Criteria
- Error boundary component created
- All major sections wrapped
- Errors don't crash entire app
- User sees helpful error message

---

## 🔵 LOW PRIORITY

### Issue #15: Add Performance Optimizations

**Title:** Add Performance Optimizations (Code Splitting, Lazy Loading)

**Labels:** `low-priority`, `refactor`, `enhancement`

**Description:**
## Optimizations to Implement

### 1. Code Splitting with React.lazy
```tsx
const Schedule = lazy(() => import('./pages/Schedule'));
const SubjectDetail = lazy(() => import('./pages/SubjectDetail'));
const Library = lazy(() => import('./pages/Library'));
```

### 2. Virtualize Large Lists
Install: `@tanstack/react-virtual`
Use in: Schedule events, subject lists

### 3. Image Lazy Loading
Add loading="lazy" to institution logos

### 4. Optimize Tailwind
Configure PurgeCSS to remove unused styles

## Time Estimate
2-3 hours

## Success Criteria
- Initial bundle size reduced 20%
- Faster page loads
- No functionality broken

---

### Issue #16: Improve Project Documentation

**Title:** Improve Project Documentation

**Labels:** `low-priority`, `documentation`

**Description:**
## Documentation to Create/Update

### 1. Update README.md
- Architecture overview
- Detailed setup instructions
- Environment variables guide
- Development workflow
- Deployment guide

### 2. Add JSDoc Comments
Add to all service methods:
```typescript
/**
 * Creates a new subject for the authenticated user
 * @param subject - Subject data
 * @returns Created subject with ID
 * @throws Error if validation fails
 */
export async function createSubject(subject: SubjectInput) {
  // ...
}
```

### 3. Create CONTRIBUTING.md
- Code style guide
- Commit message format
- PR process

### 4. Document Database Schema
Create `supabase/SCHEMA.md` with ER diagram

## Time Estimate
1-2 hours

## Success Criteria
- Complete README
- Service methods documented
- Contributing guide exists
- Schema documented

---

### Issue #17: Setup CI/CD Pipeline

**Title:** Setup CI/CD Pipeline with GitHub Actions

**Labels:** `low-priority`, `enhancement`

**Description:**
## Tasks

### 1. Create GitHub Actions Workflow
File: `.github/workflows/ci.yml`

```yaml
name: CI
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test
      - run: npm run build
```

### 2. Setup Auto-Deploy
Configure deployment to:
- Option A: Vercel
- Option B: Netlify
- Option C: Cloudflare Pages

### 3. Add Status Badges
Add to README:
- Build status
- Test coverage
- License

## Time Estimate
1-2 hours

## Success Criteria
- CI runs on every push
- Tests must pass before merge
- Auto-deploy on main branch
- Status badges visible

---

### Issue #18: Archive or Document Scraper & Parser Tools

**Title:** Archive or Document Scraper & Parser Tools

**Labels:** `low-priority`, `cleanup`, `documentation`

**Description:**
## Decision Required
Are `/scraper/` and `/parser/` directories still actively used?

### If NO (archive):
```bash
mkdir .archive
mv scraper/ .archive/
mv parser/ .archive/
mv seed_institutions.json .archive/
```

### If YES (document):
1. Create `scraper/README.md` with:
   - What it does
   - How to use it
   - Dependencies (Playwright, Cheerio)
   - Rate limiting info

2. Create `parser/README.md` with:
   - What it does
   - Python setup
   - How to run

3. Add to main README as "Data Pipeline Tools"

## Time Estimate
30 minutes

## Success Criteria
- Decision made
- Either archived or documented
- Main README updated

---

### Issue #19: Complete File Upload Feature in BlockNote Editor

**Title:** Complete File Upload Feature in BlockNote Editor

**Labels:** `low-priority`, `enhancement`, `bug`

**Description:**
## Current State
File: `src/components/editor/BlockNoteEditor.tsx`

```typescript
// TODO: Implement file upload to Supabase storage
```

File upload modal exists but backend is commented out.

## Tasks

### 1. Implement handleImageUpload
```typescript
async function handleImageUpload(file: File): Promise<string> {
  // 1. Validate file type (images only)
  // 2. Validate file size (<5MB)
  // 3. Upload to Supabase Storage
  // 4. Return public URL
}
```

### 2. Update BlockNote Config
```typescript
const editor = useBlockNote({
  uploadFile: handleImageUpload,
})
```

### 3. Add Error Handling
- File too large
- Invalid file type
- Upload failed

## Time Estimate
1-2 hours

## Success Criteria
- Users can upload images in notes
- Files stored in Supabase Storage
- Proper error messages
- Image appears in editor

---

### Issue #20: Add Structured Logging and Error Monitoring

**Title:** Add Structured Logging and Error Monitoring

**Labels:** `low-priority`, `enhancement`

**Description:**
## Problem
No production error tracking or monitoring exists.

## Solution Options

### Option A: Sentry (Recommended)
```bash
npm install @sentry/react
```

Features:
- Error tracking
- Performance monitoring
- User feedback
- Free tier: 5K events/month

### Option B: LogRocket
Features:
- Session replay
- Error tracking
- Performance monitoring
- More expensive

## Implementation

### 1. Setup Sentry
```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

### 2. Replace console.error
```typescript
// Before
console.error('Error:', error);

// After
Sentry.captureException(error);
```

### 3. Add User Context
```typescript
Sentry.setUser({
  id: user.id,
  email: user.email,
});
```

## Time Estimate
1-2 hours

## Success Criteria
- Sentry/LogRocket configured
- Errors tracked in production
- User context attached
- Performance monitored

---

### Issue #21: Migrate Resource Folders from localStorage to Supabase

**Title:** Migrate Resource Folders from localStorage to Supabase (Data Loss Risk)

**Labels:** `critical`, `database`, `bug`

**Description:**
## Problem
As pastas de recursos no SubjectDetail estão guardadas **apenas em localStorage**. Isto significa:
- Se o utilizador limpar o browser, perde todas as pastas e ficheiros organizados
- Se mudar de dispositivo, não tem acesso aos recursos
- Não há backup nenhum dos dados
- Inconsistente com o resto da app (notas, grades, etc. estão no Supabase)

## Código afetado
```typescript
// src/pages/SubjectDetail.tsx
const [resourceFolders, setResourceFolders] = useState<ResourceFolder[]>(() => {
  const saved = localStorage.getItem(`resources-${subjectId}`);
  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  localStorage.setItem(`resources-${subjectId}`, JSON.stringify(resourceFolders));
}, [resourceFolders, subjectId]);
```

## Solução

### 1. Criar tabela `resource_folders` no Supabase
```sql
CREATE TABLE resource_folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  parent_id UUID REFERENCES resource_folders(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'folder',
  color TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE resource_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own resource folders" ON resource_folders
  FOR ALL USING (auth.uid() = user_id);
```

### 2. Criar service `resource-folders.service.ts`
- CRUD operations para resource_folders
- Migração automática de localStorage para Supabase na primeira vez

### 3. Criar hook `use-resource-folders.ts`
- React Query hooks para resource_folders
- Manter a mesma interface que o estado atual

### 4. Atualizar SubjectDetail.tsx
- Substituir useState/localStorage por hooks do Supabase
- Manter compatibilidade com ficheiros já em localStorage (migração)

## Impacto
- **Risco atual:** Perda total de dados de recursos ao limpar browser
- **Após fix:** Dados persistidos, acessíveis em qualquer dispositivo

## Time Estimate
3-4 hours

## Success Criteria
- Resource folders guardadas no Supabase
- Migração automática de dados existentes em localStorage
- Funciona em múltiplos dispositivos
- RLS policies ativas

---

### Issue #22: Mobile Responsiveness

**Title:** Add Mobile Responsive Design

**Labels:** `high-priority`, `enhancement`

**Description:**
## Problem
A app não é utilizável em mobile/tablet. Estudantes universitários usam muito o telemóvel para consultar horários, notas e grades.

## Problemas específicos
1. **SubjectDetail:** PanelGroup com sidebars resizable não funciona em mobile
2. **Schedule:** Grid semanal demasiado largo para ecrãs pequenos
3. **AppSidebar:** Sidebar fixa ocupa demasiado espaço em mobile
4. **Dialogs:** Alguns dialogs (color picker, folder creation) não se adaptam
5. **Tables:** ExamsTable e grades tables não fazem scroll horizontal
6. **Dashboard:** Cards não fazem wrap correto

## Solução

### 1. Layout adaptativo no SubjectDetail
- Mobile: tabs em vez de PanelGroup (sidebar vira full-screen overlay)
- Tablet: sidebar colapsável com botão toggle
- Desktop: manter PanelGroup atual

### 2. Schedule mobile
- Mobile: vista de dia único com swipe
- Tablet: vista de 3 dias
- Desktop: vista semanal completa

### 3. Sidebar mobile
- Drawer/overlay em vez de sidebar fixa
- Bottom navigation bar com ícones

### 4. Breakpoints Tailwind
```css
/* Mobile: < 640px */
/* Tablet: 640px - 1024px */
/* Desktop: > 1024px */
```

## Files to Modify
- `src/components/layout/DashboardLayout.tsx`
- `src/components/layout/AppSidebar.tsx`
- `src/pages/SubjectDetail.tsx`
- `src/components/subjects/NotesTab.tsx`
- `src/components/subjects/ResourcesTab.tsx`
- `src/pages/Schedule.tsx`
- `src/components/schedule/WeekView.tsx`

## Time Estimate
8-12 hours

## Success Criteria
- App utilizável em iPhone/Android (320px-428px)
- App utilizável em iPad (768px-1024px)
- Sem horizontal scroll involuntário
- Touch-friendly (botões min 44px)

---

### Issue #23: Global Search

**Title:** Implement Global Search Across All Content

**Labels:** `medium-priority`, `enhancement`

**Description:**
## Problem
Não existe forma de pesquisar conteúdo globalmente. Para encontrar uma nota, o utilizador tem de navegar até à cadeira certa e procurar lá.

## Solução

### 1. Componente SearchDialog (Cmd+K)
- Modal de pesquisa estilo Spotlight/Notion
- Atalho `Cmd+K` / `Ctrl+K`
- Pesquisa em tempo real com debounce

### 2. Fontes de pesquisa
- **Cadeiras:** nome, abreviatura, professor
- **Notas:** título, conteúdo (text extraction do BlockNote JSON)
- **Ficheiros:** nome do ficheiro
- **Exames:** título, cadeira
- **Trabalhos:** título, descrição

### 3. UI
- Resultados agrupados por tipo (Cadeiras, Notas, Ficheiros, etc.)
- Ícones por tipo
- Click navega diretamente para o item
- Histórico de pesquisas recentes

### 4. Implementação
```typescript
// src/hooks/use-global-search.ts
export function useGlobalSearch(query: string) {
  // Pesquisa paralela em todas as tabelas
  // Debounce de 300ms
  // Resultados combinados e ordenados por relevância
}
```

## Time Estimate
4-6 hours

## Success Criteria
- `Cmd+K` abre modal de pesquisa
- Resultados aparecem em <300ms
- Pesquisa funciona em notas, cadeiras, exames, trabalhos
- Navegação direta para resultados

---

### Issue #24: Notifications & Reminders

**Title:** Add Notification System for Exams and Assignment Deadlines

**Labels:** `medium-priority`, `enhancement`

**Description:**
## Problem
Não há lembretes para exames próximos ou entregas de trabalhos. O utilizador tem de verificar manualmente.

## Solução

### 1. In-app notifications
- Bell icon no header com badge de contagem
- Dropdown com lista de notificações
- Tipos: exame amanhã, trabalho a entregar em 3 dias, etc.

### 2. Browser notifications (Push API)
- Pedir permissão ao utilizador
- Notificações mesmo com browser em background
- Configurável nas Settings (on/off, antecedência)

### 3. Lógica de geração
```typescript
// Gerar notificações automaticamente baseado em:
// - Exames nos próximos 7 dias
// - Trabalhos com due_date nos próximos 3 dias
// - Aulas do dia (resumo matinal)
```

### 4. Settings
- Toggle on/off
- Antecedência: 1 dia, 3 dias, 1 semana
- Tipos de notificação a receber

## Files to Create
- `src/components/notifications/NotificationBell.tsx`
- `src/components/notifications/NotificationList.tsx`
- `src/hooks/use-notifications.ts`

## Time Estimate
4-6 hours

## Success Criteria
- Ícone de notificações no header
- Alerta para exames próximos
- Alerta para entregas de trabalhos
- Browser notifications funcionais
- Configurável nas Settings

---

### Issue #25: Data Export (PDF, CSV, Markdown)

**Title:** Add Data Export Functionality

**Labels:** `medium-priority`, `enhancement`

**Description:**
## Problem
Não é possível exportar dados da app. Essencial para:
- Backup pessoal
- Partilhar notas com colegas
- Imprimir para estudar
- Migrar para outra plataforma

## Solução

### 1. Exportar notas
- **Markdown:** Converter BlockNote JSON para Markdown
- **PDF:** Usar `@react-pdf/renderer` ou `html2pdf.js`
- Botão de export no editor de notas

### 2. Exportar grades
- **CSV:** Tabela com cadeira, nome, nota, peso, data
- **PDF:** Relatório formatado com médias

### 3. Exportar horário
- **iCal (.ics):** Importável no Google Calendar, Apple Calendar
- **PDF:** Vista semanal para imprimir

### 4. Export all (backup)
- ZIP com todas as notas (MD), grades (CSV), e metadata (JSON)
- Botão nas Settings

## Files to Create
- `src/utils/export-markdown.ts`
- `src/utils/export-csv.ts`
- `src/utils/export-ical.ts`
- `src/utils/export-pdf.ts`

## Time Estimate
4-6 hours

## Success Criteria
- Notas exportáveis como Markdown e PDF
- Grades exportáveis como CSV
- Horário exportável como iCal
- Backup completo em ZIP

---

### Issue #26: Accessibility (a11y)

**Title:** Improve Accessibility (WCAG 2.1 AA Compliance)

**Labels:** `medium-priority`, `enhancement`

**Description:**
## Problem
A app não tem suporte adequado para acessibilidade:
- Falta navegação por teclado em vários componentes
- Falta ARIA labels em elementos interativos
- Focus management inconsistente em modais e sidebars
- Contraste de cores pode ser insuficiente em alguns elementos

## Solução

### 1. Navegação por teclado
- Todos os elementos interativos acessíveis com Tab
- Esc fecha modais e dropdowns
- Enter/Space ativam botões e links
- Arrow keys navegam listas (notas, pastas)

### 2. ARIA labels
- `aria-label` em botões com apenas ícone
- `aria-expanded` em menus colapsáveis
- `aria-selected` em tabs e listas
- `role="navigation"` na sidebar
- `role="main"` no conteúdo principal

### 3. Focus management
- Focus trap em modais
- Restaurar focus ao fechar modais
- Visible focus indicators (já existe via Tailwind `focus-visible`)

### 4. Contraste
- Verificar todos os textos `text-muted-foreground` contra backgrounds
- Mínimo 4.5:1 para texto normal, 3:1 para texto grande

### 5. Screen reader
- Alt text em imagens
- Anúncios live para ações (toast notifications já usam aria)
- Landmarks semânticos (`<nav>`, `<main>`, `<aside>`)

## Tools
- Lighthouse accessibility audit
- axe-core browser extension
- Teclado-only navigation test

## Time Estimate
4-6 hours

## Success Criteria
- Lighthouse accessibility score > 90
- Navegação 100% por teclado
- Screen reader lê conteúdo corretamente
- Contraste WCAG AA em todos os elementos

---

### Issue #27: Deploy to Production

**Title:** Deploy Application to Production (Vercel/Netlify)

**Labels:** `high-priority`, `enhancement`

**Description:**
## Problem
A app não está deployed. Não é acessível fora do ambiente de desenvolvimento.

## Solução Recomendada: Vercel

### 1. Setup Vercel
```bash
npm i -g vercel
vercel login
vercel
```

### 2. Environment Variables
Configurar no Vercel Dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### 3. Domínio custom (opcional)
- Configurar DNS para domínio personalizado
- SSL automático via Vercel

### 4. Preview deployments
- Cada PR cria um preview deployment automático
- Integração com GitHub Actions existente

### 5. Configuração Vite
Verificar que `vite.config.js` está correto para produção:
- Base path
- Build optimizations
- Environment variables

## Alternativa: Netlify
```bash
npm i -g netlify-cli
netlify login
netlify deploy --prod --dir=dist
```

## Time Estimate
1-2 hours

## Success Criteria
- App acessível via URL pública
- HTTPS configurado
- Environment variables seguras
- Deploy automático no push para main
- Preview deployments por PR

---

## 🎯 Sprint Plan Summary (Atualizado)

### ~~Sprint 1: Critical Fixes (Day 1)~~ ✅ CONCLUÍDO
**Issues:** ~~#1, #2, #3, #5, #6, #7, #9~~ — Todas resolvidas
**Resultado:** TypeScript strict, segurança, cleanup feito

### Sprint 2: Data Persistence & Deploy (Próximo)
**Issues:** #21 (resource folders → Supabase), #27 (deploy)
**Time:** 4-6 hours
**Prioridade:** MÁXIMA — dados em risco e app não acessível

### Sprint 3: Performance & Testing
**Issues:** #0 (performance), #4 (ESLint), #10 (virtualization), #11 (testing)
**Time:** 6-8 hours

### Sprint 4: UX & Features
**Issues:** #22 (mobile), #23 (global search), #24 (notifications)
**Time:** 12-18 hours

### Sprint 5: Polish & Production
**Issues:** #25 (export), #26 (a11y), #13 (server validation), #20 (monitoring)
**Time:** 10-14 hours

### Backlog
**Issues:** #16 (docs), #18 (archive scraper), #19 (editor upload)

### Sprint 1: Critical Fixes (Day 1)
**Issues:** #1, #2, #3, #4, #5, #6, #7, #8, #9
**Time:** 2-3 hours
**Result:** 5.5/10 → 6.5/10

### Sprint 2: Database & Testing (Days 2-4)
**Issues:** #10, #11, #13
**Time:** 5-8 hours
**Result:** 6.5/10 → 7.5/10

### Sprint 3: Refactoring (Week 2)
**Issues:** #12, #14, #15
**Time:** 6-8 hours
**Result:** 7.5/10 → 8/10

### Sprint 4: Polish (Future)
**Issues:** #16, #17, #18, #19, #20
**Time:** 6-10 hours
**Result:** 8/10 → 8.5/10

---

## 🚀 Quick Start Commands

### Delete unused files (Issues #5, #6, #9)
```bash
rm src/pages/SubjectsTest.tsx src/pages/SubjectsSimple.tsx
rm staging_course_plans_seed.csv scripts/assign-admin.js
rm src/components/ui/{form,carousel,context-menu,breadcrumb,pagination,menubar,navigation-menu}.tsx
```

### Remove unused dependencies (Issue #7)
```bash
npm uninstall yjs y-websocket y-protocols embla-carousel-react lovable-tagger
```

### Commit cleanup
```bash
git add .
git commit -m "cleanup: remove unused files and dependencies"
```
