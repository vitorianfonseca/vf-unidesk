# Schema da Base de Dados

Este documento descreve o schema da base de dados Supabase utilizada pelo VF Unidesk.

## Visão Geral

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  profiles   │────▶│  subjects   │────▶│    notes    │
└─────────────┘     └─────────────┘     └─────────────┘
                          │                    │
                          ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │    exams    │     │   folders   │
                    └─────────────┘     └─────────────┘
                          │
                          ▼
                    ┌─────────────┐
                    │ assignments │
                    └─────────────┘
```

## Tabelas

### profiles

Armazena informação adicional dos utilizadores.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK, referencia auth.users |
| `first_name` | text | Primeiro nome |
| `last_name` | text | Apelido |
| `avatar_url` | text | URL da foto de perfil |
| `course` | text | Curso do utilizador |
| `institution_id` | uuid | FK para institutions |
| `year` | integer | Ano curricular |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### institutions

Instituições de ensino.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `name` | text | Nome da instituição |
| `abbreviation` | text | Sigla (ex: FCUP) |
| `type` | text | Tipo (universidade, politécnico) |
| `location` | text | Localização |
| `website` | text | Website oficial |
| `created_at` | timestamp | Data de criação |

### subjects

Cadeiras/disciplinas do utilizador.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `name` | text | Nome da cadeira |
| `code` | text | Código (ex: CC1001) |
| `professor` | text | Nome do professor |
| `color` | text | Cor para UI |
| `ects` | integer | Créditos ECTS |
| `semester` | integer | Semestre (1 ou 2) |
| `year` | integer | Ano curricular |
| `schedule` | jsonb | Horário da cadeira |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### notes

Notas de estudo.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `folder_id` | uuid | FK para folders (opcional) |
| `title` | text | Título da nota |
| `content` | jsonb | Conteúdo BlockNote |
| `is_pinned` | boolean | Nota fixada |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### folders

Pastas para organização de notas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `parent_id` | uuid | FK para folders (subpastas) |
| `name` | text | Nome da pasta |
| `color` | text | Cor da pasta |
| `icon` | text | Ícone da pasta |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### exams

Exames e avaliações.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `title` | text | Título do exame |
| `date` | date | Data do exame |
| `time` | time | Hora do exame |
| `location` | text | Local |
| `type` | text | Tipo (exame, frequência, oral) |
| `weight` | numeric | Peso na nota final (%) |
| `notes` | text | Notas adicionais |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### assignments

Trabalhos e entregas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `title` | text | Título do trabalho |
| `description` | text | Descrição |
| `due_date` | date | Data de entrega |
| `status` | text | Estado (pending, completed) |
| `priority` | text | Prioridade (low, medium, high) |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### grades

Notas e avaliações.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `name` | text | Nome da avaliação |
| `value` | numeric | Nota obtida |
| `max_value` | numeric | Nota máxima possível |
| `weight` | numeric | Peso na nota final (%) |
| `date` | date | Data da avaliação |
| `type` | text | Tipo (exam, assignment, etc.) |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

### attendance

Registos de presença.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `user_id` | uuid | FK para auth.users |
| `subject_id` | uuid | FK para subjects |
| `date` | date | Data da aula |
| `status` | text | Estado (present, absent, late, excused) |
| `notes` | text | Notas adicionais |
| `created_at` | timestamp | Data de criação |
| `updated_at` | timestamp | Data de atualização |

## Storage Buckets

### avatars
- Fotos de perfil dos utilizadores
- Políticas: Utilizador pode ler/escrever apenas os seus ficheiros

### resources
- Ficheiros associados a cadeiras (PDFs, documentos)
- Políticas: Utilizador pode ler/escrever apenas os seus ficheiros

### note-files
- Ficheiros incorporados em notas (imagens, anexos)
- Políticas: Utilizador pode ler/escrever apenas os seus ficheiros

## Row Level Security (RLS)

Todas as tabelas têm RLS ativo. Exemplos de políticas:

```sql
-- Utilizadores só podem ver os seus próprios dados
CREATE POLICY "Users can view own data"
ON subjects FOR SELECT
USING (auth.uid() = user_id);

-- Utilizadores só podem inserir os seus próprios dados
CREATE POLICY "Users can insert own data"
ON subjects FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Utilizadores só podem atualizar os seus próprios dados
CREATE POLICY "Users can update own data"
ON subjects FOR UPDATE
USING (auth.uid() = user_id);

-- Utilizadores só podem apagar os seus próprios dados
CREATE POLICY "Users can delete own data"
ON subjects FOR DELETE
USING (auth.uid() = user_id);
```

## Índices

Recomendados para melhor performance:

```sql
-- Notas por utilizador e cadeira
CREATE INDEX idx_notes_user_subject ON notes(user_id, subject_id);

-- Exames por data
CREATE INDEX idx_exams_date ON exams(date);

-- Pastas por cadeira
CREATE INDEX idx_folders_subject ON folders(subject_id);
```

## Migrações

As migrações são geridas via Supabase Dashboard ou CLI:

```bash
# Criar nova migração
supabase migration new my_migration

# Aplicar migrações
supabase db push
```
