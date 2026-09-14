# GitHub Issues - VF UNIDESK

**Ultima atualizacao:** 2026-09-14

---

## Issues Abertas

### #41 - Icone de mensagens nao funciona - decidir se manter ou remover
**Labels:** `enhancement`, `medium-priority`
O botao MessageSquare no header nao faz nada. Decidir se implementar ou remover.

### #42 - Mobile responsiveness
**Labels:** `enhancement`
A app nao e utilizavel em mobile/tablet. Layout nao se adapta.

### #43 - Data export (PDF, CSV, iCal)
**Labels:** `enhancement`
Nao e possivel exportar dados (notas, grades, horario).

### #44 - Deploy to production (Vercel/Netlify)
**Labels:** `enhancement`
A app nao esta deployed, so funciona em ambiente local.

### #45 - Presencas: pagina nunca foi ligada ao attendanceService
**Labels:** `bug`, `high-priority`
A pagina `src/pages/Attendance.tsx` usa um `useState<AttendanceRecord[]>([])` local que nunca e
atualizado — a lista de presencas fica sempre vazia e a pagina mostra sempre o estado "Sem
registos de presencas". Isto apesar de existir um `attendanceService` (src/services/attendance.service.ts)
e hooks completos em `src/hooks/use-attendance.ts` (useAttendance, useSubjectAttendance,
useAttendanceRecord, useCreateAttendance, useUpdateAttendance, useDeleteAttendance), incluindo
subscricao em tempo real — tudo isto ja implementado e testado (ver #34, marcada como resolvida)
mas nunca ligado a esta pagina. E preciso: (1) trocar o estado local por `useAttendance`/
`useSubjectAttendance`, (2) mostrar os dados reais agrupados por cadeira, (3) construir a UI de
registo de presencas (marcar presente/falta por aula) que hoje nao existe em lado nenhum.
Descoberto ao remover o `setAttendanceData` nunca chamado (TS6133) na Tarefa 8 do plano de
correcao de erros de TypeScript.

### #46 - Notas: campo de pesquisa nunca foi construido
**Labels:** `enhancement`, `medium-priority`
O `NotesTab` (src/components/subjects/NotesTab.tsx) recebe uma prop `searchQuery` que filtra a
lista de notas por titulo, mas a prop `onSearchChange` que a alimentaria nunca e chamada em lado
nenhum do componente — nao existe nenhum campo de pesquisa (`<input>`) na sidebar de notas, nem
no desktop nem no mobile. Em `src/pages/SubjectDetail.tsx`, o estado `searchQuery` ficou congelado
a "" (o setter foi removido por nao ter nenhum consumidor). Resultado: o filtro de pesquisa de
notas existe no codigo mas e inalcancavel pelo utilizador. Falta desenhar e colocar o campo de
pesquisa (provavelmente no cabecalho da sidebar de notas, ao lado do botao "+") e voltar a ligar
`onSearchChange` a um `setSearchQuery`. Descoberto na Tarefa 8 do plano de correcao de erros de
TypeScript (prop `onSearchChange` nunca lida, TS6133).

### #47 - Notas: importar HTML para substituir conteudo de nota existente
**Labels:** `enhancement`, `low-priority`
Existe codigo pronto para importar um ficheiro `.html` e gravar o seu conteudo dentro de uma nota
ja existente (`content_type: 'html'`), mas nunca foi ligado a nenhum botao ou menu — a unica
funcionalidade de importacao de HTML realmente acessivel ao utilizador cria sempre uma nota nova
(via `onImportHtmlFile`, essa sim funcional). Removida a prop morta `onImportHtml` do `NotesTab`
e a funcao `importHtmlNote` em `SubjectDetail.tsx` (Tarefa 8, TS6133 — nunca eram chamadas). Se a
funcionalidade de "substituir conteudo desta nota por um HTML importado" ainda for desejada, e
preciso: um item de menu por nota, um input de ficheiro dedicado (o `htmlInputRef` atual esta
hardcoded para criar nota nova) e, por ser destrutivo, uma confirmacao antes de substituir o
conteudo.

### #48 - Onboarding: preview das cadeiras nunca e mostrado
**Labels:** `enhancement`, `low-priority`
O onboarding usa `useCadeirasAteAnoSemestre` para ir buscar as cadeiras do plano curricular ate ao
ano/semestre escolhido pelo utilizador (`src/pages/Onboarding.tsx`), mas o resultado nunca e
renderizado — nao ha nenhuma lista nem contagem no ecra. A criacao real das cadeiras
(`criarCadeiras.mutateAsync`) nao depende deste preview, e resolvida no servidor a partir de
`courseId`/ano/semestre. Seria util mostrar ao utilizador, antes de confirmar, quantas e quais
cadeiras vai receber (ex.: "Vais ficar com N cadeiras: ..."). Removida a chamada morta ao hook na
Tarefa 8 do plano de correcao de erros de TypeScript (`previewCadeiras` nunca lido, TS6133); esta
entrada documenta a pequena melhoria de UX que ficou por fazer.

### #50 - IA do lado do servidor (futuro)
**Labels:** `enhancement`, `future`
A IA foi removida em 2026-09-13 por nao haver orcamento para tokens e a subscricao do claude.ai
nao dar acesso a API (ver `docs/superpowers/specs/2026-09-13-fundacoes-design.md`). Quando voltar,
tem de ser do lado do servidor: a chave nunca pode estar no browser, nem no `user_metadata` do
Supabase Auth. Para documentos longos (ex.: PDFs extensos), e preciso um pipeline de secoes com
cache por seccao e um ciclo de revisao por seccao, em vez de enviar o documento inteiro de uma vez.

### #51 - `src/integrations/supabase/types.ts` esta desatualizado (colunas e tabelas em falta)
**Labels:** `bug`, `high-priority`, `typescript`
A coluna `is_active`, usada em tres `.eq('is_active', true)` de `src/services/institutions.service.ts`
(`getInstitutions`, `getCoursesByInstitution`, `searchCourses`), existe de facto na base de dados —
foi criada por `ALTER TABLE institutions/courses RENAME COLUMN ativo TO is_active` em
`supabase/migrations/20260118000001_normalize_columns_to_english.sql` (com indices dedicados,
`idx_institutions_is_active` e `idx_courses_is_active`). O problema nao e a coluna: e que os tipos
gerados em `src/integrations/supabase/types.ts` nunca foram atualizados depois dessa migracao (e de
outras). Comparando as migracoes com `types.ts`:

- **`institutions`** — `types.ts` so declara `id, name, slug, country, logo_url, website_url,
  created_at, updated_at`. Em falta: `abbreviation, type, city, district, email, phone, address,
  codigo_dges, is_active`. Adicionalmente, `website_url` em `types.ts` nao corresponde a nenhuma
  coluna real — a migracao nunca renomeia `website` para `website_url`, pelo que a coluna real
  chama-se `website`.
- **`courses`** — `types.ts` declara `id, institution_id, name, slug, degree_level, duration_years,
  created_at, updated_at`. Em falta: `total_credits, code, scientific_area, is_active`. Alem disso,
  `duration_years` em `types.ts` nao corresponde a nenhuma coluna real — a migracao renomeia
  `duracao_semestres` para `duration_semesters` (semestres, nao anos); `duration_years` parece um
  resquicio do schema English original (`20260116000000_initial_schema.sql`), que foi eliminado por
  `DROP TABLE institutions/courses CASCADE` em `20260116000002_pt_schema.sql`.
- O ficheiro `src/services/institutions.service.ts` ja documenta esta lista (comentario acima da
  interface `Institution`/`Course`, e os campos marcados opcionais `abbreviation?`, `type?`, etc.) —
  esta issue formaliza esse achado como problema de tipos a corrigir, nao de schema.

**O problema estende-se a mais tabelas** — nao e so `institutions`/`courses`:

- **`notifications`** (criada em `supabase/migrations/20260304000001_notifications.sql`) e
  **`bug_reports`** (criada em `supabase/migrations/20260301000001_bug_reports.sql`) nao aparecem
  de todo em `types.ts`. Por causa disso, o codigo que as usa tem de recorrer a `supabase as any`
  para as poder consultar — ver `src/services/notifications.service.ts:15`
  (`const db = supabase as any;`), `src/components/feedback/BugReportButton.tsx:120,179` e
  `src/pages/Admin.tsx:141,157`, todos com `// eslint-disable-next-line
  @typescript-eslint/no-explicit-any` ao lado. Isto anula por completo a proteccao do compilador
  nessas queries — exatamente o tipo de risco que os tipos gerados deviam evitar.
- **`course_subjects`** (renomeada de `cadeiras` por `20260117000002_normalize_table_names.sql`)
  tambem nao aparece em `types.ts`, mas, ao contrario das duas acima, nao encontrei nenhum
  `from('course_subjects')` no codigo — parece uma tabela orfa (o codigo usa antes `course_plans`
  para o plano curricular). Prioridade mais baixa, mas vale confirmar se ainda e precisa.

**Correcao:** regenerar os tipos com `supabase gen types typescript --project-id <id> > src/integrations/supabase/types.ts`
(ou equivalente via CLI/dashboard) contra o schema real, e so depois revisitar os `as any` em
`notifications.service.ts`, `BugReportButton.tsx` e `Admin.tsx` para os remover. Sem isso, qualquer
codigo novo que use estas colunas/tabelas continua sem proteccao do compilador — o proprio motivo
pelo qual `is_active` (e as outras) passaram despercebidas ate agora.

### #52 - Cast em `Schedule.tsx` deixa gravar categorias de evento invalidas
**Labels:** `bug`, `high-priority`
`src/pages/Schedule.tsx:402` faz `eventForm.category as EventType` ao construir o evento antes de o
gravar. O `EventDialog.tsx` oferece as opcoes `delivery`, `meeting` e `personal` no seletor de
categoria — mas o enum `event_type` na base de dados (`supabase/migrations/
20260116000000_initial_schema.sql`) so define `('exam', 'assignment', 'class', 'other')`. O cast
esconde este desalinhamento do compilador: escolher "Entrega", "Reuniao" ou "Pessoal" no dialogo
tenta gravar um valor que o enum da base de dados nao aceita. E preciso alinhar as opcoes do
`EventDialog` com o enum real (ou expandir o enum, com migracao, se as categorias forem desejadas).

### #53 - Historico de issues mede a camada de dados, nao a funcionalidade
**Labels:** `documentation`, `process`
A issue #34 ("Sistema de Presencas/Attendance") esta listada na tabela de resolvidas, e de facto
`src/services/attendance.service.ts` e `src/hooks/use-attendance.ts` existem, completos e com 11
testes. Mas a pagina `src/pages/Attendance.tsx` nunca foi ligada a nada disso (ver #45) — do ponto
de vista de quem usa a app, a funcionalidade de presencas nao existe: a pagina mostra sempre "Sem
registos". Fechar uma issue quando o servico e os hooks existem, sem confirmar que a pagina os usa,
da uma falsa sensacao de completude. Vale a pena rever as outras issues na tabela de resolvidas com
o mesmo criterio — servico/hook implementado e testado nao e o mesmo que funcionalidade acessivel
ao utilizador.

### #54 - Ler o email da escola na app (Outlook / Microsoft Graph)
**Labels:** `enhancement`, `blocked`
Objetivo: uma tab na app que mostre o email institucional (`@my.ipleiria.pt`).

**Estado: bloqueado por administracao, nao por codigo.** Tentado a 2026-09-14:

1. Registo de app no tenant do IPL (`ulo.pt` / `myipleiria.onmicrosoft.com`):
   **erro 401, sem permissao.** O IPL tranca o registo de apps a contas de aluno.
2. Registo numa conta Microsoft pessoal (`@gmail.com`): a conta **nao tem diretorio
   Entra ID**, logo nao ha onde registar. Seria preciso criar um tenant gratuito primeiro.
3. `az login` funciona (CLI instalado, sessao valida) mas nao grava conta, pela mesma
   razao: sem diretorio.

**O que falta para desbloquear:**
- Criar um tenant Entra ID gratuito numa conta pessoal (portal.azure.com -> Microsoft
  Entra ID -> Manage tenants -> Create), ou obter permissao de um administrador do IPL
- Registar a app como multitenant, redirect URI
  `https://peiciicifsxleygwxutj.supabase.co/auth/v1/callback`
- Permissoes delegadas do Graph: `Mail.Read`, `offline_access`, `openid email profile`

**Risco que se mantem por confirmar:** mesmo com tudo isto feito, o IPL pode bloquear o
consentimento do utilizador a apps externas ("Need admin approval"). Vale a pena testar
isso antes de construir: se outras apps de terceiros (Notion, Slack, Figma) entram com a
conta `@my.ipleiria.pt` sem pedir aprovacao, e bom sinal.

**Nota de arquitetura para quando avancar:** o Supabase entrega o token do provider so no
momento do login e nao o renova. Para ler email sem reautenticar todos os dias e preciso
guardar o refresh token do lado do servidor (Edge Function). O Graph nao tem custo.

### #29 - IA: Plano de Estudos Automatico
**Labels:** `enhancement`, `future`
Funcionalidade de IA para gerar planos de estudo automaticos.

### #23 - [Future] Expand target audience beyond university students
**Labels:** `enhancement`, `future`
Expandir o publico-alvo para alem de estudantes universitarios.

---

## Issues Resolvidas (Fechadas)

| # | Titulo | Categoria |
|---|--------|-----------|
| 1 | Enable Strict TypeScript Configuration | critical, refactor |
| 2 | Remove Sensitive Information from Console Logs | critical, security |
| 3 | Protect .env File from Version Control | critical, security |
| 4 | Fix ESLint Configuration to Catch Dead Code | critical, refactor |
| 5 | Delete Unused Test Pages | cleanup |
| 6 | Delete Unused UI Components | cleanup |
| 7 | Remove Unused NPM Dependencies | cleanup |
| 8 | Clean Up package.json Scripts | cleanup |
| 9 | Delete Empty and Duplicate Files | cleanup |
| 10 | Supabase Database Fresh Setup | database |
| 11 | Add Basic Testing Setup with Vitest | testing |
| 12 | Break Down Large Components into Smaller Modules | refactor |
| 13 | Implement Server-Side Validation with Supabase RPC | security, database |
| 14 | Add Error Boundaries Per Application Section | refactor |
| 15 | Add Performance Optimizations (Code Splitting, Lazy Loading) | performance |
| 16 | Improve Project Documentation | documentation |
| 17 | Setup CI/CD Pipeline with GitHub Actions | CI/CD |
| 18 | Archive or Document Scraper & Parser Tools | cleanup |
| 19 | Complete File Upload Feature in BlockNote Editor | enhancement |
| 20 | Add Structured Logging and Error Monitoring | enhancement |
| 21 | Populate institutions and courses data from DGES | database |
| 22 | Remove student number field from onboarding form | enhancement |
| 25 | Biblioteca: Sistema de ficheiros por cadeira | enhancement |
| 26 | Biblioteca: Upload multiplo de PDFs | enhancement |
| 27 | Biblioteca: Gestao de pastas estilo Finder | enhancement |
| 28 | Exames: Associar materia ao exame | enhancement |
| 30 | Persistencia de Exames e Trabalhos na Base de Dados | database |
| 31 | Integracao do Horario com Exames e Trabalhos | enhancement |
| 32 | Criar Eventos Academicos Personalizados no Calendario | enhancement |
| 33 | Sistema de Notas/Grades por Cadeira | database |
| 34 | Sistema de Presencas/Attendance | database |
| 35 | Remover Console.logs de Debug | cleanup |
| 36 | Dashboard: Mostrar Dados Reais | enhancement |
| 37 | Bug: PDF Viewer setTimeout e fragil | bug |
| 38 | Feature: Implementar pesquisa de recursos | enhancement |
| 39 | Pesquisa global no header (implementada em `src/components/layout/GlobalSearch.tsx`) | enhancement |
| 40 | Icone de notificacoes (implementado em `src/components/layout/NotificationsDropdown.tsx`) | enhancement |
| 49 | BlockEditor: `extractHeadingsFromBlocks` tipada com o `Block` generico por omissao do BlockNote em vez do schema custom (`editorSchema`, com `codeBlock` Shiki e `monacoCodeBlock`); corrigido tipando a funcao com `Block<typeof editorSchema.blockSchema, typeof editorSchema.inlineContentSchema, typeof editorSchema.styleSchema>` | bug, typescript |

### Trabalho feito sem issue no GitHub

- Fix Performance Issues (Schedule, WeekView, MonthView, ExamsTable, DashboardLayout)
- Dark mode estilo VS Code (neutral grays)
- Light mode como default
- Compact stat cards (Assignments, Exams, Grades)
- Migrate Resource Folders from localStorage to Supabase
