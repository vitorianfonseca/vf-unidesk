#!/bin/bash

# Script para adicionar todas as issues ao GitHub Project
# Uso: ./add-issues-to-project.sh

set -e

echo "📊 Adding Issues to GitHub Project"
echo ""

# Verificar se gh CLI está instalado
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI não está instalado!"
    echo "Instala com: brew install gh"
    exit 1
fi

# Verificar se está autenticado com project scope
echo "🔐 Verificando autenticação..."
if ! gh auth status &> /dev/null; then
    echo "❌ Não estás autenticado no GitHub CLI"
    echo "Corre: gh auth login"
    exit 1
fi

# Tentar verificar se tem permissões de project
if ! gh project list --owner vitorianfonseca &> /dev/null; then
    echo "⚠️  Parece que não tens permissões de 'project'"
    echo "Por favor, corre primeiro:"
    echo "  gh auth refresh -s project"
    echo ""
    read -p "Já correste 'gh auth refresh -s project'? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Abortado. Corre 'gh auth refresh -s project' primeiro."
        exit 1
    fi
fi

# Obter informações do repositório
REPO="vitorianfonseca/vf-unidesk-main"
PROJECT_NUMBER=9

echo "📦 Repositório: $REPO"
echo "📊 Project: #$PROJECT_NUMBER (Unidesk)"
echo ""

# Contador
ADDED=0
FAILED=0

# Função para adicionar issue ao project
add_issue() {
    local issue_number=$1
    local priority=$2

    echo -n "  Adding issue #$issue_number ($priority)... "

    if gh project item-add "$PROJECT_NUMBER" \
        --owner vitorianfonseca \
        --url "https://github.com/$REPO/issues/$issue_number" &> /dev/null; then
        echo "✅"
        ((ADDED++))
    else
        echo "❌ (pode já estar adicionada)"
        ((FAILED++))
    fi
}

# Adicionar issues CRITICAL
echo "🔴 Adding CRITICAL issues..."
add_issue 21 "CRITICAL"
add_issue 22 "CRITICAL"
add_issue 23 "CRITICAL"
add_issue 24 "CRITICAL"

# Adicionar issues HIGH PRIORITY
echo ""
echo "🟠 Adding HIGH PRIORITY issues..."
add_issue 25 "HIGH"
add_issue 26 "HIGH"
add_issue 27 "HIGH"
add_issue 28 "HIGH"
add_issue 29 "HIGH"

# Adicionar issues MEDIUM PRIORITY
echo ""
echo "🟡 Adding MEDIUM PRIORITY issues..."
add_issue 30 "MEDIUM"
add_issue 31 "MEDIUM"
add_issue 32 "MEDIUM"
add_issue 33 "MEDIUM"
add_issue 34 "MEDIUM"

# Adicionar issues LOW PRIORITY
echo ""
echo "🔵 Adding LOW PRIORITY issues..."
add_issue 35 "LOW"
add_issue 36 "LOW"
add_issue 37 "LOW"
add_issue 38 "LOW"
add_issue 39 "LOW"
add_issue 40 "LOW"

# Resumo
echo ""
echo "═══════════════════════════════════════"
echo "✅ Concluído!"
echo "═══════════════════════════════════════"
echo ""
echo "📊 Resumo:"
echo "  ✅ Adicionadas: $ADDED issues"
echo "  ❌ Falharam: $FAILED issues (provavelmente já estavam no project)"
echo ""
echo "🎯 Próximos passos:"
echo "  1. Vai ao project: https://github.com/users/vitorianfonseca/projects/9"
echo "  2. Organiza as issues no Kanban (Backlog → Ready)"
echo "  3. Começa a trabalhar nas CRITICAL!"
echo ""
echo "💡 Dica: Para trabalhar numa issue:"
echo "  gh issue develop <número> --checkout"
echo ""
