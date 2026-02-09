![CI](https://github.com/vitorianfonseca/vf-unidesk-main/actions/workflows/ci.yml/badge.svg)

# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

# VF Unidesk - Pipeline Automático de Ingestão de Cursos e Planos Curriculares

## Setup

1. Instalar dependências Node.js:
   ```bash
   npm install
   ```
2. Instalar dependências Python:
   ```bash
   pip install pdfplumber
   ```
3. Garantir acesso ao Postgres (psql) e permissões para criar extensões (unaccent).

## Como correr o pipeline

### 1. Descobrir cursos e planos (HTML)
```bash
npm run crawl
```
- Output: `scraper/courses_discovery.json`

### 2. Fazer parsing de PDFs (se necessário)
```bash
python parser/parse_pdfs.py <input_dir> <output_csv>
```
- Exemplo: `python parser/parse_pdfs.py ./pdfs ./parser/parsed_units.csv`

### 3. Importar dados para staging (manual ou script)
- Inserir dados extraídos (HTML/PDF) em `staging_course_plans` (via CSV ou script).

### 4. Importar para tabelas finais
```bash
npm run import
```
- Executa o pipeline SQL de UPSERT idempotente.

## Queries de validação
- Cursos sem unidades curriculares:
  ```sql
  SELECT course_name, COUNT(*) FROM staging_course_plans WHERE subject_name IS NULL GROUP BY course_name HAVING COUNT(*) > 0;
  ```
- Duplicados:
  ```sql
  SELECT name, COUNT(*) FROM institutions GROUP BY name HAVING COUNT(*) > 1;
  ```

## Boas práticas de scraping
- Respeitar robots.txt e rate limits (1-2 req/seg).
- Não scrapear páginas com login.
- Logar erros e partials.

## Estrutura do projeto
- `seed_institutions.json` — lista de instituições públicas
- `scraper/` — scripts Node para crawling
- `parser/` — scripts Python para parsing de PDFs
- `db/` — schema, pipeline SQL, views

## Ambiente
- Node.js >= 18
- Python >= 3.8
- Postgres >= 13

---

Qualquer dúvida ou erro, abre uma issue ou pede ajuda!
