#!/bin/bash

# Script para criar todas as issues no GitHub e adicionar ao Project
# Uso: ./create-github-issues.sh

set -e

echo "🚀 Creating GitHub Issues for VF Unidesk Cleanup"
echo ""

# Verificar se gh CLI está instalado
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI não está instalado!"
    echo "Instala com: brew install gh"
    exit 1
fi

# Verificar se está autenticado
if ! gh auth status &> /dev/null; then
    echo "❌ Não estás autenticado no GitHub CLI"
    echo "Corre: gh auth login"
    exit 1
fi

# Obter o nome do repositório atual
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
echo "📦 Repositório: $REPO"
echo ""

# Obter o número do project (assumindo que é o primeiro project)
PROJECT_NUMBER=$(gh project list --owner vitoriafonseca --format json | jq -r '.[0].number' 2>/dev/null || echo "")

if [ -z "$PROJECT_NUMBER" ]; then
    echo "⚠️  Não foi possível encontrar o Project. As issues serão criadas mas não adicionadas ao Project."
    echo "   Podes adicionar manualmente depois."
    ADD_TO_PROJECT=false
else
    echo "📊 Project encontrado: #$PROJECT_NUMBER"
    ADD_TO_PROJECT=true
fi

echo ""
echo "⏳ A criar labels..."

# Criar labels (ignora se já existirem)
gh label create "critical" --color "B60205" --description "Blocker para produção" 2>/dev/null || true
gh label create "high-priority" --color "FF6B6B" --description "Importante, fazer logo" 2>/dev/null || true
gh label create "medium-priority" --color "FFA500" --description "Fazer quando possível" 2>/dev/null || true
gh label create "low-priority" --color "0E8A16" --description "Nice to have" 2>/dev/null || true
gh label create "cleanup" --color "FBCA04" --description "Remover código/ficheiros" 2>/dev/null || true
gh label create "security" --color "D73A4A" --description "Problemas de segurança" 2>/dev/null || true
gh label create "refactor" --color "5319E7" --description "Melhorar código existente" 2>/dev/null || true
gh label create "database" --color "0075CA" --description "Trabalho relacionado com DB" 2>/dev/null || true
gh label create "dependencies" --color "D4C5F9" --description "node_modules/package.json" 2>/dev/null || true
gh label create "testing" --color "BFD4F2" --description "Setup de testes" 2>/dev/null || true

echo "✅ Labels criadas!"
echo ""
echo "⏳ A criar issues..."
echo ""

# Função para criar issue e adicionar ao project
create_issue() {
    local title="$1"
    local body="$2"
    local labels="$3"

    # Criar issue e obter o número
    ISSUE_URL=$(gh issue create \
        --title "$title" \
        --body "$body" \
        --label "$labels")

    ISSUE_NUMBER=$(echo "$ISSUE_URL" | grep -oE '[0-9]+$')

    echo "✅ Issue #$ISSUE_NUMBER criada: $title"

    # Adicionar ao project se possível
    if [ "$ADD_TO_PROJECT" = true ]; then
        gh project item-add "$PROJECT_NUMBER" --owner vitoriafonseca --url "$ISSUE_URL" 2>/dev/null || true
    fi
}

# ==========================================
# 🔴 CRITICAL ISSUES
# ==========================================

echo "🔴 Creating CRITICAL issues..."

# Issue #1
create_issue \
    "Enable Strict TypeScript Configuration" \
    "## Problem
TypeScript is configured with very weak type checking, losing 70% of TypeScript's benefits:
- \`noImplicitAny: false\` - Allows implicit any types
- \`strictNullChecks: false\` - Doesn't validate null/undefined
- \`noUnusedLocals: false\` - Allows unused variables
- \`noUnusedParameters: false\` - Allows unused parameters

## Solution
1. Update \`tsconfig.json\`:
\`\`\`json
{
  \"compilerOptions\": {
    \"noImplicitAny\": true,
    \"strictNullChecks\": true,
    \"noUnusedLocals\": true,
    \"noUnusedParameters\": true
  }
}
\`\`\`

2. Fix type errors that appear (estimated 20-30 errors)
3. Run \`npm run build\` to verify

## Files likely to need fixes
- \`src/hooks/useAuth.tsx\`
- \`src/services/*.ts\`
- \`src/pages/Schedule.tsx\`

## Time Estimate
30 min config + 1-2h fixes

## Success Criteria
- ✅ All TypeScript strict flags enabled
- ✅ No compilation errors
- ✅ Build succeeds" \
    "critical,refactor"

# Issue #2
create_issue \
    "Remove Sensitive Information from Console Logs" \
    "## Security Issue
Auth flow exposes sensitive user information to browser console:

\`\`\`typescript
// src/hooks/useAuth.tsx
console.log('[Auth] Tentando login:', email);  // ❌ Exposes email
console.log('[Auth] Login bem-sucedido para', email);  // ❌ Exposes email
console.log('[Auth] Erro no login:', error);  // ❌ May expose error details
\`\`\`

## Impact
- User emails visible in browser DevTools
- Potential credential exposure
- Privacy violation

## Solution
1. Remove all \`console.log\` statements from \`src/hooks/useAuth.tsx\`
2. For production debugging, implement proper logging:
   - Option A: Silent in production
   - Option B: Use Sentry/LogRocket (separate issue)

## Time Estimate
15 minutes

## Success Criteria
- ✅ No console.log statements in auth flow
- ✅ No sensitive data logged to browser console" \
    "critical,security,bug"

# Issue #3
create_issue \
    "Protect .env File from Version Control" \
    "## Security Issue
\`.env\` file is tracked in git (visible in \`git status\`), exposing:
- Supabase API keys
- Database credentials
- OAuth secrets

## Solution

1. Add \`.env\` to \`.gitignore\`:
\`\`\`bash
# .gitignore
.env
.env.local
.env.*.local
\`\`\`

2. Create \`.env.example\` template:
\`\`\`bash
# .env.example
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
\`\`\`

3. Remove from git history:
\`\`\`bash
git rm --cached .env
git add .gitignore .env.example
git commit -m \"security: remove .env from version control\"
\`\`\`

4. Update README with setup instructions

## Time Estimate
5 minutes

## Success Criteria
- ✅ \`.env\` not tracked in git
- ✅ \`.env.example\` exists with template
- ✅ README documents env setup" \
    "critical,security"

# Issue #4
create_issue \
    "Fix ESLint Configuration to Catch Dead Code" \
    "## Problem
ESLint is configured to ignore common code quality issues:

\`\`\`javascript
// eslint.config.js
rules: {
  \"@typescript-eslint/no-unused-vars\": \"off\",  // ❌ Allows dead code
}
\`\`\`

This allows:
- Unused imports to accumulate
- Dead code to remain in codebase
- Unused variables/functions

## Solution
Update \`eslint.config.js\`:
\`\`\`javascript
rules: {
  \"@typescript-eslint/no-unused-vars\": \"warn\",
  \"@typescript-eslint/no-explicit-any\": \"warn\",
}
\`\`\`

## Time Estimate
10 minutes

## Success Criteria
- ✅ ESLint warns on unused variables
- ✅ ESLint warns on explicit \`any\` types
- ✅ No breaking changes (warnings only)" \
    "critical,refactor"

# ==========================================
# 🟠 HIGH PRIORITY ISSUES
# ==========================================

echo "🟠 Creating HIGH PRIORITY issues..."

# Issue #5
create_issue \
    "Delete Unused Test Pages" \
    "## Files to Delete
- \`src/pages/SubjectsTest.tsx\` - Test page, not in routing
- \`src/pages/SubjectsSimple.tsx\` - Setup instructions, not integrated

## Verification
These pages are NOT referenced in \`src/App.tsx\` routing.

## Commands
\`\`\`bash
rm src/pages/SubjectsTest.tsx
rm src/pages/SubjectsSimple.tsx
\`\`\`

## Time Estimate
2 minutes

## Success Criteria
- ✅ Files deleted
- ✅ \`npm run build\` succeeds
- ✅ No broken imports" \
    "high-priority,cleanup"

# Issue #6
create_issue \
    "Delete Unused UI Components" \
    "## Problem
7 shadcn-ui components are imported but never used, adding ~50KB to bundle.

## Files to Delete
\`\`\`bash
rm src/components/ui/form.tsx
rm src/components/ui/carousel.tsx
rm src/components/ui/context-menu.tsx
rm src/components/ui/breadcrumb.tsx
rm src/components/ui/pagination.tsx
rm src/components/ui/menubar.tsx
rm src/components/ui/navigation-menu.tsx
\`\`\`

## Verification
None of these components are imported anywhere in the codebase.

## Time Estimate
5 minutes

## Success Criteria
- ✅ Components deleted
- ✅ \`npm run build\` succeeds
- ✅ Bundle size reduced" \
    "high-priority,cleanup"

# Issue #7
create_issue \
    "Remove Unused NPM Dependencies" \
    "## Problem
Several dependencies are installed but never imported, wasting ~500MB in node_modules.

## Decision Required
**Are you implementing real-time collaborative editing with BlockNote?**

### If NO (recommended for MVP):
\`\`\`bash
npm uninstall yjs y-websocket y-protocols
npm uninstall embla-carousel-react
npm uninstall --save-dev lovable-tagger
\`\`\`

### If YES:
Keep \`yjs\`, \`y-websocket\`, \`y-protocols\` and document usage in README.

## Unused Dependencies
- \`yjs\` - CRDT library (not imported)
- \`y-websocket\` - WebSocket sync (not imported)
- \`y-protocols\` - Collaboration protocols (not imported)
- \`embla-carousel-react\` - Only used in deleted carousel.tsx
- \`lovable-tagger\` - Proprietary AI tool (dev dependency)

## Time Estimate
10 minutes

## Success Criteria
- ✅ Unused packages removed
- ✅ \`package-lock.json\` updated
- ✅ \`npm run build\` succeeds
- ✅ ~500MB saved in node_modules" \
    "high-priority,dependencies,cleanup"

# Issue #8
create_issue \
    "Clean Up package.json Scripts" \
    "## Problem
\`package.json\` references a non-existent database import script.

## File to Fix
\`package.json\` line 14:
\`\`\`json
\"import\": \"psql -f db/import_staging_to_final.sql\"
\`\`\`

## Reason
The \`db/\` directory doesn't exist anymore.

## Solution
Remove the \`\"import\"\` script from \`package.json\`.

## Time Estimate
2 minutes

## Success Criteria
- ✅ Script removed from package.json
- ✅ No broken npm commands" \
    "high-priority,cleanup"

# Issue #9
create_issue \
    "Delete Empty and Duplicate Files" \
    "## Files to Delete

1. **Empty file:**
   - \`staging_course_plans_seed.csv\` (0 bytes, not referenced)

2. **Duplicate script:**
   - \`scripts/assign-admin.js\` (keep \`.mjs\` version only)

## Commands
\`\`\`bash
rm staging_course_plans_seed.csv
rm scripts/assign-admin.js
\`\`\`

## Time Estimate
2 minutes

## Success Criteria
- ✅ Files deleted
- ✅ \`.mjs\` script still works
- ✅ Cleaner repository" \
    "high-priority,cleanup"

# ==========================================
# 🟡 MEDIUM PRIORITY ISSUES
# ==========================================

echo "🟡 Creating MEDIUM PRIORITY issues..."

# Issue #10
create_issue \
    "Supabase Database Fresh Setup" \
    "## Objective
Set up clean Supabase database from scratch with proper migrations and security.

## Current State
- ✅ Supabase project created
- ✅ Google OAuth enabled
- ❌ No database schema yet

## Tasks

### 1. Create Migration Directory
\`\`\`bash
mkdir -p supabase/migrations
\`\`\`

### 2. Create Initial Schema
File: \`supabase/migrations/001_initial_schema.sql\`

Tables needed:
- \`profiles\` (user data)
- \`institutions\` (universities)
- \`courses\` (degree programs)
- \`course_plans\` (curriculum)
- \`subjects\` (user's enrolled courses)
- \`grades\`, \`exams\`, \`assignments\`, \`attendance\`
- \`files\`, \`folders\`, \`notes\`

### 3. Setup Row Level Security (RLS)
- Enable RLS on all tables
- Create policies for user isolation
- Allow public read for institutions/courses

### 4. Create Indexes
- Foreign keys
- Frequently queried columns
- user_id columns

### 5. Documentation
Create \`supabase/README.md\` documenting:
- Schema design
- Migration process
- RLS policies
- Backup strategy

## Time Estimate
2-3 hours

## Success Criteria
- ✅ Migrations run successfully
- ✅ RLS policies tested
- ✅ Auth flow works
- ✅ Documentation complete" \
    "medium-priority,database,enhancement"

# Issue #11
create_issue \
    "Add Basic Testing Setup with Vitest" \
    "## Problem
No tests exist in the codebase. Critical paths (auth, data operations) are untested.

## Solution

### 1. Install Dependencies
\`\`\`bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
\`\`\`

### 2. Create Vitest Config
File: \`vitest.config.ts\`

### 3. Add Test Scripts
\`\`\`json
{
  \"scripts\": {
    \"test\": \"vitest\",
    \"test:ui\": \"vitest --ui\",
    \"test:coverage\": \"vitest --coverage\"
  }
}
\`\`\`

### 4. Write Initial Tests
Priority tests:
1. \`src/hooks/useAuth.test.tsx\` - Login/logout flow
2. \`src/services/subjects.service.test.ts\` - CRUD operations
3. \`src/hooks/useProfile.test.tsx\` - Profile loading
4. \`src/pages/Dashboard.test.tsx\` - Renders without crash
5. \`src/pages/Auth.test.tsx\` - Form validation

## Time Estimate
1-2 hours

## Target Coverage
30% initial coverage (increase over time to 70%)

## Success Criteria
- ✅ Vitest configured
- ✅ 5 test files created
- ✅ All tests passing
- ✅ CI can run tests" \
    "medium-priority,testing,enhancement"

# Issue #12
create_issue \
    "Break Down Large Components into Smaller Modules" \
    "## Problem
3 components are too large (>600 lines), making them hard to maintain and test.

## Components to Refactor

### 1. Schedule.tsx (1,092 lines)
**Split into:**
- \`ScheduleCalendar.tsx\` - Grid view component
- \`EventModal.tsx\` - Event details modal
- \`EventForm.tsx\` - Add/edit event form
- \`ScheduleFilters.tsx\` - Filter controls
- \`Schedule.tsx\` - Main orchestrator (<200 lines)

### 2. Sidebar.tsx (637 lines)
**Split into:**
- \`NavSection.tsx\` - Section with title + items
- \`NavItem.tsx\` - Single navigation item
- \`UserMenu.tsx\` - User avatar + dropdown menu
- \`Sidebar.tsx\` - Main layout (<200 lines)

### 3. SubjectDetail.tsx (631 lines)
**Split into:**
- \`SubjectHeader.tsx\` - Title, actions, metadata
- \`SubjectFiles.tsx\` - File list component
- \`SubjectNotes.tsx\` - Notes editor section
- \`SubjectDetail.tsx\` - Main container (<200 lines)

## Time Estimate
3-4 hours total

## Success Criteria
- ✅ Each component <300 lines
- ✅ All functionality preserved
- ✅ No bugs introduced
- ✅ Easier to test" \
    "medium-priority,refactor"

# Issue #13
create_issue \
    "Implement Server-Side Validation with Supabase RPC" \
    "## Problem
Only client-side validation exists (Zod forms). Backend doesn't validate inputs.

## Security Risk
- Malicious users can bypass client validation
- Invalid data could enter database
- No audit trail of rejected requests

## Solution
Create Supabase RPC (Remote Procedure Call) functions with validation.

### Functions to Create
1. \`create_subject()\`
2. \`update_subject()\`
3. \`create_note()\`
4. \`upload_file()\` with file type/size validation

## Time Estimate
2-3 hours

## Success Criteria
- ✅ RPC functions created
- ✅ Validation logic implemented
- ✅ Frontend updated to use RPCs
- ✅ Error messages user-friendly" \
    "medium-priority,database,security"

# Issue #14
create_issue \
    "Add Error Boundaries Per Application Section" \
    "## Problem
Only 1 error boundary exists at app root. If any component crashes, entire app crashes.

## Solution
Add granular error boundaries for better UX.

### Sections to Wrap
- Dashboard
- Subjects
- Schedule
- Library
- Settings
- Admin

## Time Estimate
1 hour

## Success Criteria
- ✅ Error boundary component created
- ✅ All major sections wrapped
- ✅ Errors don't crash entire app
- ✅ User sees helpful error message" \
    "medium-priority,refactor,enhancement"

# ==========================================
# 🔵 LOW PRIORITY ISSUES
# ==========================================

echo "🔵 Creating LOW PRIORITY issues..."

# Issue #15
create_issue \
    "Add Performance Optimizations (Code Splitting, Lazy Loading)" \
    "## Optimizations to Implement

### 1. Code Splitting with React.lazy
### 2. Virtualize Large Lists
### 3. Image Lazy Loading
### 4. Optimize Tailwind

## Time Estimate
2-3 hours

## Success Criteria
- ✅ Initial bundle size reduced 20%
- ✅ Faster page loads
- ✅ No functionality broken" \
    "low-priority,refactor,enhancement"

# Issue #16
create_issue \
    "Improve Project Documentation" \
    "## Documentation to Create/Update

### 1. Update README.md
- Architecture overview
- Detailed setup instructions
- Environment variables guide
- Development workflow
- Deployment guide

### 2. Add JSDoc Comments
Add to all service methods

### 3. Create CONTRIBUTING.md
- Code style guide
- Commit message format
- PR process

### 4. Document Database Schema
Create \`supabase/SCHEMA.md\` with ER diagram

## Time Estimate
1-2 hours

## Success Criteria
- ✅ Complete README
- ✅ Service methods documented
- ✅ Contributing guide exists
- ✅ Schema documented" \
    "low-priority,documentation"

# Issue #17
create_issue \
    "Setup CI/CD Pipeline with GitHub Actions" \
    "## Tasks

### 1. Create GitHub Actions Workflow
File: \`.github/workflows/ci.yml\`

### 2. Setup Auto-Deploy
Configure deployment to Vercel/Netlify/Cloudflare Pages

### 3. Add Status Badges
Add to README

## Time Estimate
1-2 hours

## Success Criteria
- ✅ CI runs on every push
- ✅ Tests must pass before merge
- ✅ Auto-deploy on main branch
- ✅ Status badges visible" \
    "low-priority,enhancement"

# Issue #18
create_issue \
    "Archive or Document Scraper & Parser Tools" \
    "## Decision Required
Are \`/scraper/\` and \`/parser/\` directories still actively used?

### If NO (archive):
Move to \`.archive/\` directory

### If YES (document):
Create README files documenting usage

## Time Estimate
30 minutes

## Success Criteria
- ✅ Decision made
- ✅ Either archived or documented
- ✅ Main README updated" \
    "low-priority,cleanup,documentation"

# Issue #19
create_issue \
    "Complete File Upload Feature in BlockNote Editor" \
    "## Current State
File: \`src/components/editor/BlockNoteEditor.tsx\`

\`\`\`typescript
// TODO: Implement file upload to Supabase storage
\`\`\`

## Tasks
1. Implement handleImageUpload
2. Update BlockNote Config
3. Add Error Handling

## Time Estimate
1-2 hours

## Success Criteria
- ✅ Users can upload images in notes
- ✅ Files stored in Supabase Storage
- ✅ Proper error messages
- ✅ Image appears in editor" \
    "low-priority,enhancement,bug"

# Issue #20
create_issue \
    "Add Structured Logging and Error Monitoring" \
    "## Problem
No production error tracking or monitoring exists.

## Solution Options
- Option A: Sentry (Recommended)
- Option B: LogRocket

## Time Estimate
1-2 hours

## Success Criteria
- ✅ Sentry/LogRocket configured
- ✅ Errors tracked in production
- ✅ User context attached
- ✅ Performance monitored" \
    "low-priority,enhancement"

echo ""
echo "✅ Todas as issues foram criadas com sucesso!"
echo ""
echo "📊 Resumo:"
echo "  - 4 issues CRITICAL 🔴"
echo "  - 5 issues HIGH PRIORITY 🟠"
echo "  - 5 issues MEDIUM PRIORITY 🟡"
echo "  - 6 issues LOW PRIORITY 🔵"
echo "  Total: 20 issues"
echo ""
echo "🎯 Próximos passos:"
echo "  1. Vai ao GitHub Project e organiza as issues no Kanban"
echo "  2. Move as issues CRITICAL para 'Ready'"
echo "  3. Começa a trabalhar!"
echo ""
echo "🚀 Quick start: gh issue list --label critical"
