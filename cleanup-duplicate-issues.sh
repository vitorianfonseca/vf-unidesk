#!/bin/bash

# Script para apagar issues duplicadas (#1-20)
# Mantém apenas as issues #21-40 (mais recentes)

set -e

echo "🧹 Cleaning up duplicate issues..."
echo ""

# Verificar se gh CLI está instalado
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI não está instalado!"
    exit 1
fi

echo "⚠️  ATENÇÃO: Vou apagar as issues #1-20 (duplicadas)"
echo "   Vou manter as issues #21-40 (mais recentes)"
echo ""
read -p "Tens a certeza? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Abortado."
    exit 1
fi

echo ""
echo "🗑️  A apagar issues duplicadas..."

DELETED=0
FAILED=0

for i in {1..20}; do
    echo -n "  Apagando issue #$i... "
    if gh issue close $i --reason "not planned" --comment "Duplicado de #$((i+20))" &> /dev/null; then
        echo "✅"
        ((DELETED++))
    else
        echo "❌"
        ((FAILED++))
    fi
    sleep 0.5  # Para não fazer spam da API
done

echo ""
echo "═══════════════════════════════════════"
echo "✅ Limpeza concluída!"
echo "═══════════════════════════════════════"
echo ""
echo "📊 Resumo:"
echo "  ✅ Fechadas: $DELETED issues"
echo "  ❌ Falharam: $FAILED issues"
echo ""
echo "📋 Issues ativas agora: #21-40 (20 issues)"
echo ""
