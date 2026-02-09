# GitHub Issues - VF UNIDESK

**Ultima atualizacao:** 2026-02-09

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

### Trabalho feito sem issue no GitHub

- Fix Performance Issues (Schedule, WeekView, MonthView, ExamsTable, DashboardLayout)
- Dark mode estilo VS Code (neutral grays)
- Light mode como default
- Compact stat cards (Assignments, Exams, Grades)
- Migrate Resource Folders from localStorage to Supabase
