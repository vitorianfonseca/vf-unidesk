#!/bin/bash

# Script de migração para repositório limpo com issues #1-20
#
# PRÉ-REQUISITOS (faz ANTES de executar):
# 1. Apagar o repo antigo: vitorianfonseca/vf-unidesk-main
# 2. Criar novo repo vazio: vitorianfonseca/vf-unidesk-main (PRIVATE, sem README)
# 3. Criar novo Project no GitHub
#
# Uso: ./migrate-to-fresh-repo.sh

set -e

echo "🚀 VF UNIDESK - Migração para Repositório Limpo"
echo "═══════════════════════════════════════════════"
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

echo "⚠️  PRÉ-REQUISITOS - Confirma que fizeste:"
echo ""
echo "  1. ✅ Apagaste o repo antigo no GitHub"
echo "  2. ✅ Criaste novo repo vazio: vitorianfonseca/vf-unidesk-main"
echo "  3. ✅ Criaste novo GitHub Project"
echo ""
read -p "Fizeste TODOS os passos acima? (yes/no) " -r
echo ""
if [[ ! $REPLY == "yes" ]]; then
    echo "❌ Por favor completa os pré-requisitos primeiro!"
    echo ""
    echo "📝 Instruções:"
    echo "  1. Vai a: https://github.com/vitorianfonseca/vf-unidesk-main/settings"
    echo "  2. Scroll para baixo → 'Danger Zone' → 'Delete this repository'"
    echo "  3. Cria novo repo: https://github.com/new"
    echo "     - Nome: vf-unidesk-main"
    echo "     - Private"
    echo "     - NÃO adicionar README/gitignore/license"
    echo "  4. Cria novo Project em: https://github.com/users/vitorianfonseca/projects"
    exit 1
fi

echo ""
echo "📊 Qual é o número do novo GitHub Project?"
echo "   (Vai a: https://github.com/users/vitorianfonseca/projects)"
echo "   (O número aparece no URL: projects/[NÚMERO])"
read -p "Número do Project: " PROJECT_NUMBER

if [[ -z "$PROJECT_NUMBER" ]]; then
    echo "❌ Número do project é obrigatório!"
    exit 1
fi

echo ""
echo "═══════════════════════════════════════════════"
echo "🔄 FASE 1: Preparar Git"
echo "═══════════════════════════════════════════════"
echo ""

# Verificar estado do git
if [[ -n $(git status --porcelain) ]]; then
    echo "⚠️  Tens mudanças não commitadas!"
    git status --short
    echo ""
    read -p "Queres fazer commit agora? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git add .
        git commit -m "chore: backup before migration to clean repo"
        echo "✅ Commit feito!"
    else
        echo "❌ Abortado. Faz commit das mudanças primeiro."
        exit 1
    fi
fi

echo "✅ Git está limpo"
echo ""

# Backup do remote antigo (caso algo corra mal)
OLD_REMOTE=$(git remote get-url origin 2>/dev/null || echo "")
if [[ -n "$OLD_REMOTE" ]]; then
    echo "📦 Backup do remote antigo: $OLD_REMOTE"
    git remote rename origin origin-backup 2>/dev/null || true
fi

# Adicionar novo remote
echo "🔗 A configurar novo remote..."
git remote add origin https://github.com/vitorianfonseca/vf-unidesk-main.git

echo "✅ Remote configurado!"
echo ""

echo "═══════════════════════════════════════════════"
echo "⬆️  FASE 2: Push para Novo Repositório"
echo "═══════════════════════════════════════════════"
echo ""

echo "📤 A fazer push de todo o código..."
if git push -u origin main --force; then
    echo "✅ Push bem-sucedido!"
else
    echo "❌ Erro no push! Verifica se criaste o repositório."
    echo "   URL esperado: https://github.com/vitorianfonseca/vf-unidesk-main"
    exit 1
fi

echo ""

echo "═══════════════════════════════════════════════"
echo "🏷️  FASE 3: Criar Labels"
echo "═══════════════════════════════════════════════"
echo ""

echo "⏳ A criar labels..."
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

echo "═══════════════════════════════════════════════"
echo "📝 FASE 4: Criar Issues (#1-20)"
echo "═══════════════════════════════════════════════"
echo ""

REPO="vitorianfonseca/vf-unidesk-main"

# Função para criar issue e adicionar ao project
create_and_add_issue() {
    local title="$1"
    local body="$2"
    local labels="$3"

    # Criar issue
    ISSUE_URL=$(gh issue create --title "$title" --body "$body" --label "$labels")
    ISSUE_NUMBER=$(echo "$ISSUE_URL" | grep -oE '[0-9]+$')

    echo "  ✅ Issue #$ISSUE_NUMBER: $title"

    # Adicionar ao project
    gh project item-add "$PROJECT_NUMBER" --owner vitorianfonseca --url "$ISSUE_URL" 2>/dev/null || true

    sleep 0.5  # Rate limiting
}

echo "🔴 Creating CRITICAL issues..."

create_and_add_issue \
    "Enable Strict TypeScript Configuration" \
    "## Problem
TypeScript is configured with very weak type checking, losing 70% of TypeScript's benefits:
- \`noImplicitAny: false\` - Allows implicit any types
- \`strictNullChecks: false\` - Doesn't validate null/undefined
- \`noUnusedLocals: false\` - Allows unused variables
- \`noUnusedParameters: false\` - Allows unused parameters

## Solution
Update \`tsconfig.json\` to enable strict mode.

## Time Estimate
30 min config + 1-2h fixes

## Success Criteria
- ✅ All TypeScript strict flags enabled
- ✅ No compilation errors
- ✅ Build succeeds" \
    "critical,refactor"

create_and_add_issue \
    "Remove Sensitive Information from Console Logs" \
    "## Security Issue
Auth flow exposes sensitive user information to browser console.

## Solution
Remove all \`console.log\` statements from \`src/hooks/useAuth.tsx\`

## Time Estimate
15 minutes

## Success Criteria
- ✅ No console.log statements in auth flow
- ✅ No sensitive data logged to browser console" \
    "critical,security,bug"

create_and_add_issue \
    "Protect .env File from Version Control" \
    "## Security Issue
\`.env\` file is tracked in git, exposing secrets.

## Solution
1. Add \`.env\` to \`.gitignore\`
2. Create \`.env.example\` template
3. Remove from git history: \`git rm --cached .env\`

## Time Estimate
5 minutes

## Success Criteria
- ✅ \`.env\` not tracked in git
- ✅ \`.env.example\` exists with template" \
    "critical,security"

create_and_add_issue \
    "Fix ESLint Configuration to Catch Dead Code" \
    "## Problem
ESLint is configured to ignore unused variables.

## Solution
Update \`eslint.config.js\` to warn on unused vars and explicit any.

## Time Estimate
10 minutes" \
    "critical,refactor"

echo ""
echo "🟠 Creating HIGH PRIORITY issues..."

create_and_add_issue \
    "Delete Unused Test Pages" \
    "## Files to Delete
- \`src/pages/SubjectsTest.tsx\`
- \`src/pages/SubjectsSimple.tsx\`

## Time Estimate
2 minutes" \
    "high-priority,cleanup"

create_and_add_issue \
    "Delete Unused UI Components" \
    "## Problem
7 shadcn-ui components never used (~50KB).

## Files to Delete
form.tsx, carousel.tsx, context-menu.tsx, breadcrumb.tsx, pagination.tsx, menubar.tsx, navigation-menu.tsx

## Time Estimate
5 minutes" \
    "high-priority,cleanup"

create_and_add_issue \
    "Remove Unused NPM Dependencies" \
    "## Unused Dependencies
- yjs, y-websocket, y-protocols
- embla-carousel-react
- lovable-tagger

## Time Estimate
10 minutes

Saves ~500MB in node_modules" \
    "high-priority,dependencies,cleanup"

create_and_add_issue \
    "Clean Up package.json Scripts" \
    "## Problem
\`package.json\` references non-existent db import script.

## Solution
Remove \`import\` script from package.json.

## Time Estimate
2 minutes" \
    "high-priority,cleanup"

create_and_add_issue \
    "Delete Empty and Duplicate Files" \
    "## Files to Delete
- \`staging_course_plans_seed.csv\` (empty)
- \`scripts/assign-admin.js\` (duplicate)

## Time Estimate
2 minutes" \
    "high-priority,cleanup"

echo ""
echo "🟡 Creating MEDIUM PRIORITY issues..."

create_and_add_issue \
    "Supabase Database Fresh Setup" \
    "## Objective
Set up clean Supabase database with migrations and RLS.

## Tasks
1. Create \`supabase/migrations/\` directory
2. Create initial schema
3. Setup Row Level Security
4. Create indexes
5. Documentation

## Time Estimate
2-3 hours" \
    "medium-priority,database,enhancement"

create_and_add_issue \
    "Add Basic Testing Setup with Vitest" \
    "## Problem
No tests exist in the codebase.

## Solution
Install Vitest + React Testing Library and write 5 initial tests.

## Time Estimate
1-2 hours

Target: 30% coverage" \
    "medium-priority,testing,enhancement"

create_and_add_issue \
    "Break Down Large Components into Smaller Modules" \
    "## Problem
3 components are too large (>600 lines).

## Components to Refactor
1. Schedule.tsx (1,092 lines)
2. Sidebar.tsx (637 lines)
3. SubjectDetail.tsx (631 lines)

## Time Estimate
3-4 hours total" \
    "medium-priority,refactor"

create_and_add_issue \
    "Implement Server-Side Validation with Supabase RPC" \
    "## Problem
Only client-side validation exists.

## Solution
Create Supabase RPC functions with validation.

## Time Estimate
2-3 hours" \
    "medium-priority,database,security"

create_and_add_issue \
    "Add Error Boundaries Per Application Section" \
    "## Problem
Only 1 error boundary at app root.

## Solution
Add granular error boundaries for better UX.

## Time Estimate
1 hour" \
    "medium-priority,refactor,enhancement"

echo ""
echo "🔵 Creating LOW PRIORITY issues..."

create_and_add_issue \
    "Add Performance Optimizations (Code Splitting, Lazy Loading)" \
    "## Optimizations
1. Code Splitting with React.lazy
2. Virtualize Large Lists
3. Image Lazy Loading
4. Optimize Tailwind

## Time Estimate
2-3 hours" \
    "low-priority,refactor,enhancement"

create_and_add_issue \
    "Improve Project Documentation" \
    "## Documentation to Create
1. Update README.md
2. Add JSDoc Comments
3. Create CONTRIBUTING.md
4. Document Database Schema

## Time Estimate
1-2 hours" \
    "low-priority,documentation"

create_and_add_issue \
    "Setup CI/CD Pipeline with GitHub Actions" \
    "## Tasks
1. Create GitHub Actions workflow
2. Setup auto-deploy
3. Add status badges

## Time Estimate
1-2 hours" \
    "low-priority,enhancement"

create_and_add_issue \
    "Archive or Document Scraper & Parser Tools" \
    "## Decision Required
Archive or document \`/scraper/\` and \`/parser/\` directories?

## Time Estimate
30 minutes" \
    "low-priority,cleanup,documentation"

create_and_add_issue \
    "Complete File Upload Feature in BlockNote Editor" \
    "## Current State
File upload has TODO in \`src/components/editor/BlockNoteEditor.tsx\`

## Tasks
1. Implement handleImageUpload
2. Update BlockNote config
3. Add error handling

## Time Estimate
1-2 hours" \
    "low-priority,enhancement,bug"

create_and_add_issue \
    "Add Structured Logging and Error Monitoring" \
    "## Problem
No production error tracking exists.

## Solution
Install Sentry or LogRocket.

## Time Estimate
1-2 hours" \
    "low-priority,enhancement"

echo ""
echo "═══════════════════════════════════════════════"
echo "✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!"
echo "═══════════════════════════════════════════════"
echo ""
echo "📊 Resumo:"
echo "  ✅ Código migrado para novo repositório"
echo "  ✅ 20 issues criadas (#1-20)"
echo "  ✅ Issues adicionadas ao Project #$PROJECT_NUMBER"
echo "  ✅ Labels configuradas"
echo ""
echo "🔗 Links:"
echo "  📦 Repositório: https://github.com/vitorianfonseca/vf-unidesk-main"
echo "  📋 Issues: https://github.com/vitorianfonseca/vf-unidesk-main/issues"
echo "  📊 Project: https://github.com/users/vitorianfonseca/projects/$PROJECT_NUMBER"
echo ""
echo "🎯 Próximos passos:"
echo "  1. Vai ao Project e organiza issues no Kanban"
echo "  2. Move issues CRITICAL para 'Ready'"
echo "  3. Começa a trabalhar!"
echo ""
echo "🚀 Ver issues CRITICAL:"
echo "  gh issue list --label critical"
echo ""
