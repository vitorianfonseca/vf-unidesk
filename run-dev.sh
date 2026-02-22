#!/bin/bash

# Script helper para correr o projeto VF UNIDESK
# Criado automaticamente

echo "🚀 VF UNIDESK - Starting Development Server"
echo "============================================"
echo ""

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm não encontrado!"
    echo ""
    echo "Por favor instala pnpm primeiro:"
    echo "  npm install -g pnpm"
    echo ""
    echo "Ou usa npm diretamente:"
    echo "  npm install"
    echo "  npm run dev"
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 A instalar dependências..."
    pnpm install
    echo ""
fi

# Start dev server
echo "🔥 A iniciar servidor de desenvolvimento..."
echo ""
pnpm dev
