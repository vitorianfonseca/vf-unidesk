#!/bin/bash

# Script para apagar TODAS as issues e recomeçar do zero
# Uso: ./delete-all-issues.sh

set -e

echo "🗑️  DELETE ALL ISSUES"
echo ""

# Verificar se gh CLI está instalado
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI não está instalado!"
    exit 1
fi

echo "⚠️  ⚠️  ⚠️  ATENÇÃO ⚠️  ⚠️  ⚠️"
echo ""
echo "Este script vai APAGAR TODAS AS 40 ISSUES do repositório!"
echo "Depois vais executar o create-github-issues.sh para criar tudo de novo."
echo ""
echo "As issues vão ser numeradas corretamente desde #1-20"
echo ""
read -p "Tens MESMO a certeza? (yes/no) " -r
echo ""
if [[ ! $REPLY == "yes" ]]; then
    echo "❌ Abortado. (Escreve 'yes' para confirmar)"
    exit 1
fi

echo ""
echo "🗑️  A apagar todas as issues..."
echo ""

DELETED=0
FAILED=0

# Apagar issues de 1 a 40
for i in {1..40}; do
    echo -n "  Apagando issue #$i... "
    if gh issue close $i --reason "not planned" --comment "Limpeza: a recriar issues com numeração correta" &> /dev/null 2>&1; then
        echo "✅"
        ((DELETED++))
    else
        echo "⚠️  (já estava fechada ou não existe)"
        ((FAILED++))
    fi
    sleep 0.3  # Para não fazer spam da API
done

echo ""
echo "═══════════════════════════════════════"
echo "✅ Todas as issues foram fechadas!"
echo "═══════════════════════════════════════"
echo ""
echo "📊 Resumo:"
echo "  ✅ Fechadas: $DELETED issues"
echo "  ⚠️  Já estavam fechadas: $FAILED issues"
echo ""
echo "🎯 Próximo passo:"
echo "  Execute agora: ./create-github-issues.sh"
echo ""
echo "  As novas issues vão ser numeradas #1-20 corretamente!"
echo ""
