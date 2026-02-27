<div align="center">

# 🎓 VF Unidesk

**O teu espaço de estudo inteligente**

Uma plataforma all-in-one para estudantes universitários — gere cadeiras, notas, horários, classificações e gera notas de estudo com IA a partir dos teus PDFs.

[![CI](https://github.com/vitorianfonseca/vf-unidesk/actions/workflows/ci.yml/badge.svg)](https://github.com/vitorianfonseca/vf-unidesk/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## ✨ Funcionalidades

### 📚 Gestão de Cadeiras
Organiza todas as tuas cadeiras num só sítio. Acede a notas, recursos, classificações e faltas de forma rápida e intuitiva.

### 📝 Editor de Notas Rico
Editor Tiptap com suporte a:
- Formatação completa (negrito, itálico, títulos, listas, blockquotes)
- Blocos de código com syntax highlighting (Monaco Editor)
- Upload de imagens com redimensionamento
- Tabelas, colunas, separadores horizontais
- Highlight de texto e links

### 🤖 Gerador de Notas com IA
Carrega os teus PDFs e deixa a IA criar notas de estudo estruturadas e bonitas automaticamente.
- Suporta **Gemini 1.5 Flash** e **GPT-4o**
- Três modos: Completo · Detalhado · Resumido
- Output em HTML com sidebar de navegação, índice e componentes visuais

### 🗂️ Recursos & Pastas
Organiza ficheiros por pastas dentro de cada cadeira. Faz upload direto para o Supabase Storage.

### 📅 Horário Semanal
Vista semanal do horário com eventos académicos, exames e trabalhos.

### 🏆 Classificações
Regista e acompanha as notas de cada cadeira com médias calculadas automaticamente.

### 🔍 Pesquisa Global
`Cmd+K` — pesquisa instantânea em cadeiras, notas, ficheiros, exames e trabalhos.

### 🌙 Tema & Idioma
Modo claro/escuro e suporte a múltiplos idiomas (PT · EN).

---

## 📸 Screenshots

<!-- Adiciona aqui os teus screenshots depois de fazer deploy -->

| Dashboard | Cadeiras | Notas |
|-----------|----------|-------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Cadeiras](docs/screenshots/subjects.png) | ![Notas](docs/screenshots/notes.png) |

| Gerador de IA | Horário | Definições |
|--------------|---------|-----------|
| ![IA](docs/screenshots/ai-generator.png) | ![Horário](docs/screenshots/schedule.png) | ![Definições](docs/screenshots/settings.png) |

---

## 🛠️ Tech Stack

| Categoria | Tecnologia |
|-----------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| UI | shadcn/ui + Tailwind CSS + Radix UI |
| Editor | Tiptap |
| Backend | Supabase (PostgreSQL + Storage + Auth) |
| State | TanStack Query v5 |
| IA | Google Gemini 1.5 Flash · OpenAI GPT-4o |
| Testes | Vitest + Testing Library |
| CI/CD | GitHub Actions |

---

## 🚀 Começar

### Pré-requisitos

- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/) >= 9
- Conta [Supabase](https://supabase.com/)

### Instalação

```bash
# 1. Clona o repositório
git clone https://github.com/vitorianfonseca/vf-unidesk.git
cd vf-unidesk

# 2. Instala as dependências
pnpm install

# 3. Configura as variáveis de ambiente
cp .env.example .env.local
# Preenche VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

# 4. Aplica as migrações da base de dados
# (no dashboard do Supabase ou com o CLI)

# 5. Inicia o servidor de desenvolvimento
pnpm dev
```

### Variáveis de ambiente

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

---

## 🤖 Configurar IA

As chaves de API são guardadas localmente no browser (não vão para o servidor).

1. Vai a **Definições → IA**
2. Escolhe o provider: **Gemini** (recomendado, grátis) ou **OpenAI**
3. Cola a tua API key e clica **Guardar**

**Obter chave Gemini (grátis):** [Google AI Studio](https://aistudio.google.com/apikey)
**Obter chave OpenAI:** [OpenAI Platform](https://platform.openai.com/api-keys)

---

## 🧪 Testes & Qualidade

```bash
# Correr testes
pnpm test

# Type check
pnpm exec tsc --noEmit

# Lint
pnpm lint

# Build de produção
pnpm build
```

O CI corre automaticamente em cada push: **Lint → Type Check → Tests → Build**

---

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── ai/           # Componentes de IA (SummaryGenerator, QuizGenerator...)
│   ├── editor/       # RichEditor (Tiptap)
│   ├── layout/       # AppSidebar, DashboardLayout, GlobalSearch
│   ├── schedule/     # WeekView, EventDialog
│   ├── subjects/     # NotesTab, ResourcesTab, GradesTab...
│   ├── tiptap-*/     # Biblioteca de componentes Tiptap
│   └── ui/           # shadcn/ui componentes base
├── hooks/            # React hooks customizados
├── pages/            # Rotas/páginas da app
├── services/         # Lógica de negócio e chamadas Supabase
│   └── ai/           # Serviços de IA (note-generator, summaries...)
├── types/            # Tipos TypeScript
└── integrations/
    └── supabase/     # Cliente e tipos gerados
supabase/
└── migrations/       # Migrações SQL
```

---

## 🤝 Contribuir

1. Faz fork do repositório
2. Cria uma branch: `git checkout -b feat/nova-funcionalidade`
3. Faz commit: `git commit -m 'feat: adiciona nova funcionalidade'`
4. Push: `git push origin feat/nova-funcionalidade`
5. Abre um Pull Request

---

<div align="center">

Feito com ❤️ por [Vitória Fonseca](https://github.com/vitorianfonseca)

</div>
