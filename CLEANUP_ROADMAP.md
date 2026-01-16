# 🧹 VF UNIDESK - Cleanup & Improvement Roadmap

**Status:** 5.5/10 → Target: 8/10
**Generated:** 2026-01-16

---

## 📊 Quick Stats

| Category | Count | Action |
|----------|-------|--------|
| Files to Delete | 10 | Remove |
| Unused Dependencies | 5+ | Uninstall |
| Security Issues | 3 | Fix |
| Config Issues | 4 | Update |
| Missing Tests | All | Add |
| Large Components | 3 | Refactor |

---

## 🎯 Issues by Priority

### 🔴 CRITICAL (Do First - Day 1)

#### Issue #1: Enable Strict TypeScript
**Labels:** `critical`, `refactor`
**Time:** 30 min + 1-2h fixes

**Current State:**
```json
// tsconfig.json
"noImplicitAny": false,
"strictNullChecks": false,
"noUnusedLocals": false,
"noUnusedParameters": false
```

**Action:**
1. Change all to `true`
2. Fix type errors that appear
3. Run `npm run build` to verify

---

#### Issue #2: Remove Sensitive Logging
**Labels:** `critical`, `security`
**Time:** 15 min

**Files to fix:**
- `src/hooks/useAuth.tsx` - Remove all `console.log` with emails/user data

---

#### Issue #3: Protect .env File
**Labels:** `critical`, `security`
**Time:** 5 min

**Actions:**
1. Add `.env` to `.gitignore`
2. Create `.env.example` with dummy values
3. Run: `git rm --cached .env`

---

#### Issue #4: Fix ESLint Configuration
**Labels:** `critical`, `refactor`
**Time:** 10 min

**Change:**
```javascript
rules: {
  "@typescript-eslint/no-unused-vars": "warn",
  "@typescript-eslint/no-explicit-any": "warn",
}
```

---

### 🟠 HIGH PRIORITY (Day 1-2)

#### Issue #5: Delete Unused Test Pages
**Labels:** `high-priority`, `cleanup`
**Time:** 2 min

**Files to delete:**
```bash
rm src/pages/SubjectsTest.tsx
rm src/pages/SubjectsSimple.tsx
```

---

#### Issue #6: Delete Unused UI Components
**Labels:** `high-priority`, `cleanup`
**Time:** 5 min

**Files to delete:**
```bash
rm src/components/ui/form.tsx
rm src/components/ui/carousel.tsx
rm src/components/ui/context-menu.tsx
rm src/components/ui/breadcrumb.tsx
rm src/components/ui/pagination.tsx
rm src/components/ui/menubar.tsx
rm src/components/ui/navigation-menu.tsx
```

---

#### Issue #7: Remove Unused Dependencies
**Labels:** `high-priority`, `dependencies`, `cleanup`
**Time:** 10 min

**If NOT using real-time collaborative editing:**
```bash
npm uninstall yjs y-websocket y-protocols
npm uninstall embla-carousel-react
npm uninstall --save-dev lovable-tagger
```

---

#### Issue #8: Clean Up package.json Scripts
**Labels:** `high-priority`, `cleanup`
**Time:** 2 min

**Remove line 14:**
```json
"import": "psql -f db/import_staging_to_final.sql"
```

---

#### Issue #9: Delete Empty/Duplicate Files
**Labels:** `high-priority`, `cleanup`
**Time:** 2 min

```bash
rm staging_course_plans_seed.csv
rm scripts/assign-admin.js
```

---

### 🟡 MEDIUM PRIORITY (Day 2-3)

#### Issue #10: Supabase Database Fresh Setup
**Labels:** `medium-priority`, `database`
**Time:** 2-3 hours

**Steps:**
1. Create `/supabase/migrations/` directory
2. Create initial schema SQL
3. Setup Row Level Security policies
4. Create indexes
5. Document schema

---

#### Issue #11: Add Basic Testing Setup
**Labels:** `medium-priority`, `testing`
**Time:** 1-2 hours

**Install:**
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

**Write tests for:**
- useAuth hook
- subjects service
- useProfile hook

---

#### Issue #12: Break Down Large Components
**Labels:** `medium-priority`, `refactor`
**Time:** 3-4 hours

**Files to refactor:**
- `Schedule.tsx` (1,092 lines) → Split into 4-5 components
- `Sidebar.tsx` (637 lines) → Split into 3-4 components
- `SubjectDetail.tsx` (631 lines) → Split into 3-4 components

---

#### Issue #13: Implement Server-Side Validation
**Labels:** `medium-priority`, `database`, `security`
**Time:** 2-3 hours

**Create Supabase RPC functions for validation**

---

#### Issue #14: Add Error Boundaries Per Section
**Labels:** `medium-priority`, `refactor`
**Time:** 1 hour

**Wrap major sections with error boundaries**

---

### 🔵 LOW PRIORITY (Week 2+)

#### Issue #15: Performance Optimizations
**Labels:** `low-priority`, `refactor`
**Time:** 2-3 hours

- Code splitting
- Lazy loading
- Virtualization

---

#### Issue #16: Documentation
**Labels:** `low-priority`, `docs`
**Time:** 1-2 hours

- Update README
- Add JSDoc comments
- Document schema

---

#### Issue #17: CI/CD Pipeline
**Labels:** `low-priority`
**Time:** 1-2 hours

- GitHub Actions
- Auto-deploy

---

#### Issue #18: Archive Scraper & Parser
**Labels:** `low-priority`, `cleanup`
**Time:** 30 min

**Move to `.archive/` if not using**

---

#### Issue #19: Complete File Upload Feature
**Labels:** `low-priority`, `refactor`
**Time:** 1-2 hours

**Fix TODO in BlockNoteEditor.tsx**

---

#### Issue #20: Structured Logging
**Labels:** `low-priority`, `refactor`
**Time:** 1-2 hours

**Add Sentry or LogRocket**

---

## 🗓️ Suggested Sprint Plan

### **Sprint 1: Critical Fixes (Day 1)**
Issues: #1, #2, #3, #4, #5, #6, #7, #8, #9
**Result:** 5.5/10 → 6.5/10

### **Sprint 2: Database & Testing (Days 2-4)**
Issues: #10, #11, #13
**Result:** 6.5/10 → 7.5/10

### **Sprint 3: Refactoring (Week 2)**
Issues: #12, #14, #15
**Result:** 7.5/10 → 8/10

---

## 💡 Quick Start Command

```bash
# Delete unused files
rm src/pages/SubjectsTest.tsx src/pages/SubjectsSimple.tsx
rm staging_course_plans_seed.csv scripts/assign-admin.js
rm src/components/ui/{form,carousel,context-menu,breadcrumb,pagination,menubar,navigation-menu}.tsx

# Remove dependencies
npm uninstall yjs y-websocket y-protocols embla-carousel-react lovable-tagger

# Commit
git add .
git commit -m "cleanup: remove unused files and dependencies"
```

---

## 📈 Progress Tracking

```markdown
## Sprint 1
- [ ] #1: Strict TypeScript
- [ ] #2: Remove Logging
- [ ] #3: Protect .env
- [ ] #4: Fix ESLint
- [ ] #5: Delete Test Pages
- [ ] #6: Delete UI Components
- [ ] #7: Remove Dependencies
- [ ] #8: Clean package.json
- [ ] #9: Delete Files

## Sprint 2
- [ ] #10: Supabase Setup
- [ ] #11: Testing
- [ ] #13: Validation

## Sprint 3
- [ ] #12: Refactor Components
- [ ] #14: Error Boundaries
- [ ] #15: Performance
```
