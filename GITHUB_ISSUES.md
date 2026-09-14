# GitHub Issues - VF UNIDESK

**Ultima atualizacao:** 2026-09-14

---

## Issues Abertas

### #39 - Pesquisa global no header nao funciona
**Labels:** `enhancement`, `high-priority`
O campo de pesquisa no AppHeader e puramente visual — sem onChange, sem state, sem logica.

### #40 - Icone de notificacoes (sino) nao funciona
**Labels:** `enhancement`, `high-priority`
O botao Bell no header nao faz nada. Badge sempre visivel sem notificacoes reais.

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
e hooks completos em `src/hooks/use-attendance.ts` (useAttendances, useAttendanceBySubject,
useAttendanceStats, useCreateAttendance, useUpdateAttendance, useDeleteAttendance), incluindo
subscricao em tempo real — tudo isto ja implementado e testado (ver #34, marcada como resolvida)
mas nunca ligado a esta pagina. E preciso: (1) trocar o estado local por `useAttendances`/
`useAttendanceBySubject`, (2) mostrar os dados reais agrupados por cadeira, (3) construir a UI de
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
| 49 | BlockEditor: `extractHeadingsFromBlocks` tipada com o `Block` generico por omissao do BlockNote em vez do schema custom (`editorSchema`, com `codeBlock` Shiki e `monacoCodeBlock`); corrigido tipando a funcao com `Block<typeof editorSchema.blockSchema, typeof editorSchema.inlineContentSchema, typeof editorSchema.styleSchema>` | bug, typescript |

### Trabalho feito sem issue no GitHub

- Fix Performance Issues (Schedule, WeekView, MonthView, ExamsTable, DashboardLayout)
- Dark mode estilo VS Code (neutral grays)
- Light mode como default
- Compact stat cards (Assignments, Exams, Grades)
- Migrate Resource Folders from localStorage to Supabase
