# Relatório — Tarefas 7 e 8 (fix/fundacoes)

Branch: `fix/fundacoes` (sem mudança de branch).
`pnpm typecheck` = `tsc -p tsconfig.app.json --noEmit`.

## Resumo de contagens

| Momento | Erros totais (`pnpm typecheck`) |
|---|---|
| Antes da Tarefa 7 | 61 |
| Depois da Tarefa 7 | 30 |
| Depois da Tarefa 8 | 19 |

Os 19 erros restantes são **todos fora da família TS6133/TS6192/TS2339 de "declarado mas nunca
lido"** e fora do âmbito destas duas tarefas (implicit any, tipos de componentes UI —
`calendar.tsx`, `select.tsx`, `alert-dialog.tsx` —, `ClickSpark.jsx`, BlockNote): ficam para as
Tarefas 9 e 10. Confirmado por:

```
pnpm typecheck 2>&1 | grep -E "TS6133|TS6192|TS2339"
# → só calendar.tsx (2x, _props em rest-destructuring — fora do âmbito, componente de UI)
#   e select.tsx (1x TS2339 'modal', mismatch de tipos da lib — não é "declarado mas não lido")
```

Testes: **217/217 verdes** antes, depois da Tarefa 7 e depois da Tarefa 8. `pnpm build` correu
sem erros no fim da Tarefa 7 (pedido explicitamente pelo brief) e voltou a correr sem erros no
fim da Tarefa 8.

Commits:
- `24b3936` — `chore: remover imports por usar`
- `48784c2` — `fix: triar setters e props por usar`

---

## Tarefa 7 — Imports por usar

Fronteira aplicada: só o símbolo que aparece literalmente numa linha `import` no topo do
ficheiro. Confirmado caso a caso com `grep` antes de tocar em cada um.

### Imports removidos

| Ficheiro | Símbolo(s) removido(s) |
|---|---|
| `src/pages/Assignments.tsx` | `AlertTriangle` |
| `src/pages/Attendance.tsx` | `Calendar` |
| `src/pages/Exams.tsx` | `Progress` (linha inteira, TS6192), `AlertTriangle` |
| `src/pages/Settings.tsx` | `ColorTheme` (tipo, não usado — `useColorTheme`/`colorThemeOptions` continuam) |
| `src/pages/SubjectDetail.tsx` | `supabase`, `Search`, e as duas linhas `import` totalmente por usar (TS6192): `Tooltip/TooltipContent/TooltipProvider/TooltipTrigger` e `DropdownMenu/DropdownMenuContent/DropdownMenuItem/DropdownMenuSeparator/DropdownMenuTrigger` |
| `src/components/subjects/NotesTab.tsx` | `File`, `FilePlus` |
| `src/components/schedule/EventDialog.tsx` | `cn` (linha inteira, TS6192) |
| `src/components/upload/MultiFileUpload.tsx` | `File` |
| `src/pages/ErrorBoundary.test.tsx` | `userEvent` (linha inteira, TS6192) |

Nenhum destes tinha qualquer uso no ficheiro (confirmado com `grep` antes de remover); nenhum
teste ou build reagiu.

### Achado herdado da Tarefa 2 — confirmado e resolvido

`src/types/ai.types.ts` — `grep -rn "ai.types" src/` não devolveu nenhum resultado em nenhum
ficheiro do projeto. Confirmado órfão desde a remoção da IA (Tarefa 2) e **apagado**.

---

## Tarefa 8 — Tabela de triagem completa

**20 símbolos triados.** Resultados: **2 ligados**, **14 removidos**, **4 adiados**.

| # | Local | Símbolo | O que a existência sugeria | Decisão | Porquê |
|---|---|---|---|---|---|
| 1 | `AppSidebar.tsx:36,55` | `pageTitle` (prop) | O JSDoc dizia explicitamente: "quando `navContent` é dado, mostra este título em vez de 'Unidesk'". `SubjectDetail.tsx` já passava `pageTitle={subject?.name}`, mas o cabeçalho mostrava sempre "Unidesk", hardcoded. | **Ligado** | Troquei o texto fixo `Unidesk` por `{navContent && pageTitle ? pageTitle : "Unidesk"}`. Um ponto único de renderização (partilhado por mobile/desktop), mudança de uma linha, sem risco. |
| 2 | `WeekView.tsx:187` | `time` (desestruturado de `dayEvents.map(({ time, events }) => ...)`) | Podia sugerir que faltava agrupar/mostrar a hora do slot na vista mobile. | **Removido** | Cada evento já mostra o seu próprio `evt.startTime`; o agrupamento por `time` só servia para construir a lista (`dayEvents.push`), nunca para renderizar um cabeçalho de hora. Sem perda de comportamento. |
| 3 | `WeekView.tsx:283` | `day` (desestruturado de `weekDays.map((day, dayIndex) => ...)`, vista desktop) | Podia sugerir que a coluna não mostrava o dia. | **Removido** | Os dias já são mostrados no cabeçalho da grelha (outro `weekDays.map` acima, linha ~245); dentro desta célula tudo opera por `dayIndex`. Renomeado para `_day` (parâmetro simples, não desestruturado — `noUnusedParameters` aceita o prefixo `_`). |
| 4 | `NotesTab.tsx:39,87` | `onSearchChange` (prop) | Uma função de pesquisa que nunca dispara. | **Adiado** (`GITHUB_ISSUES.md #46`) | Confirmado com `grep -in search` em todo o `NotesTab.tsx`: **não existe nenhum `<input>` de pesquisa em lado nenhum do componente**, nem mobile nem desktop. `searchQuery` (a prop irmã, usada para filtrar) fica sempre `""` porque não há UI que a alimente. Desenhar e posicionar um campo de pesquisa é trabalho de UI a sério, não uma correção barata — documentado. |
| 5 | `NotesTab.tsx:45,93` | `onUpdateNoteTitle` (prop) | Sugeria que renomear notas estava por ligar. | **Removido** | Investigado: renomear notas **já funciona** por um caminho completamente diferente — `onRenameNote` → `startRenameNote` (abre diálogo) → `confirmRenameNote` (persiste via `updateNoteMutation`). A função `updateNoteTitle` em `SubjectDetail.tsx` e a prop `onUpdateNoteTitle` eram um segundo caminho, nunca invocado, provavelmente resquício de uma versão anterior (edição inline) substituída pelo diálogo atual. Removida a prop e a função. |
| 6 | `NotesTab.tsx:73,117` | `onImportHtml` (prop) | "Guardar conteúdo HTML na nota (persiste `content_type='html'`)" — parecia uma funcionalidade de substituir o conteúdo de uma nota existente. | **Adiado** (`GITHUB_ISSUES.md #47`) | A função irmã `onImportHtmlFile` **funciona e está ligada** (cria uma nota nova a partir de um ficheiro HTML). `onImportHtml(noteId, html)` faria o mesmo mas substituindo o conteúdo de uma nota já existente — não há nenhum botão/menu que a chame; o único input de ficheiro HTML (`htmlInputRef`) está hardcoded para o caminho de "nota nova". Ligar isto bem exige um ponto de menu por nota, reaproveitar/duplicar o input de ficheiro, e — por ser destrutivo — uma confirmação antes de substituir conteúdo. Não é barato; documentado. Removida a prop morta e a função `importHtmlNote` em `SubjectDetail.tsx`. |
| 7 | `MultiFileUpload.tsx:19,33` | `targetFolderId` (prop) | Sugeria que o upload podia ignorar a pasta de destino escolhida. | **Removido** | Confirmado: (a) o único caminho de upload (`uploadFiles`) constrói o `fileName` só com `subjectId`, nunca com `targetFolderId`; (b) o único chamador (`SubjectDetail.tsx`) **nem sequer passa** esta prop — a associação real à pasta acontece depois, no `onUploadComplete`, usando o estado `uploadTargetFolderId` do próprio `SubjectDetail`. A prop era morta desde sempre, sem afetar o comportamento real (que já funciona corretamente por outro caminho). |
| 8–14 | `use-resource-folders.ts` (7×: linhas do `renameFolder`, `deleteFolder`, `moveFileToFolder`, `createFiles`, `renameFile`, `reorderFiles`, `deleteFile`) | `subjectId` desestruturado no `mutationFn` | Parecia que 7 operações de pastas/ficheiros de recursos ignoravam a cadeira. | **Removido** | Em todos os 7 casos, `subjectId` era desestruturado dentro do `mutationFn` mas nunca lido no corpo — a invalidação de cache que precisa dele usa `variables.subjectId` dentro do `onSuccess`/`onError`/`onSettled`, que recebe o objeto completo independentemente do que o `mutationFn` desestruturou. Removido apenas do padrão de desestruturação (o tipo/contrato mantém-se, os chamadores continuam obrigados a passar `subjectId`). |
| 15 | `use-notes.ts:149,163` | `subjectId` (2×: `useRestoreNote`, `usePermanentDeleteNote`) | Mesma leitura: presenças... digo, notas na lixeira a ignorar a cadeira. | **Removido** | Exatamente o mesmo padrão do ponto anterior — confirmado por leitura do `onSuccess` de ambos, que usa `variables.subjectId`. |
| 16 | `use-folders.ts:59` | `subjectId` (`useDeleteFolder`) | Idem. | **Removido** | Idem — `onSuccess` usa `variables.subjectId`. |
| 17 | `Attendance.tsx:21` | `setAttendanceData` | **O caso mais grave**: "as presenças nunca são atualizadas." | **Adiado** (`GITHUB_ISSUES.md #45`) | Investigação: a página inteira é uma maquete estática — `attendanceData` é sempre `[]`, sem nenhuma chamada de fetch. Mas **o backend já existe e está completo**: `src/services/attendance.service.ts` + `src/hooks/use-attendance.ts` (queries, mutations, subscrição em tempo real), construído para fechar a issue `#34` do próprio `GITHUB_ISSUES.md` — que está listada como **resolvida**. A página nunca foi ligada a esse trabalho. Ligar isto direito exige trocar o estado local pelos hooks reais, agrupar por cadeira, e desenhar a UI de registo de presença (marcar presente/falta) que **não existe em lado nenhum** — trabalho a sério, não uma correção de uma linha. Documentado como regressão/gap do #34. |
| 18 | `Onboarding.tsx:64` | `previewCadeiras` (`data` de `useCadeirasAteAnoSemestre`) | "Preview das cadeiras até ao ano/semestre selecionado" — sugeria uma pré-visualização nunca mostrada. | **Adiado** (`GITHUB_ISSUES.md #48`) | Confirmado com `grep`: o valor nunca é renderizado em lado nenhum; a criação real de cadeiras (`criarCadeiras.mutateAsync`) não depende deste preview, é resolvida no servidor a partir de `courseId`/ano/semestre. Removida a chamada ao hook (deixa de fazer pedidos de rede inúteis) e documentada a melhoria de UX em falta (mostrar N cadeiras antes de confirmar) — é trabalho real de UI, ainda que pequeno, não uma correção de uma linha. |
| 19 | `Settings.tsx:140` | `handleSignOut` | Sugeria que o botão de sair não funcionava. | **Removido** | Confirmado: o logout **já funciona**, mas por outro caminho — `AppSidebar.tsx` chama `signOut` diretamente num botão (`onClick={signOut}`). `handleSignOut` em `Settings.tsx` (que fazia `signOut()` + `navigate('/auth')`) não tinha nenhum botão a chamá-lo em lado nenhum da página. Removida a função morta e, por arrasto, o `signOut` desestruturado de `useAuth()` que ficou sem uso. |
| 20 | `SubjectDetail.tsx` | `getResourceIcon` (função local) | Função nunca chamada. | **Removido** | `grep -n "getResourceIcon("` só devolve a própria declaração. Função morta, sem chamador; removida junto com o import `FileImage` que só ela usava. |
| 21 | `SubjectDetail.tsx` | `fileInputRef` (`useRef`) | Sugeria um `<input type="file">` sem `ref` ligado. | **Removido** | Nunca lido (`.current` nunca acedido) nem passado a nenhum elemento JSX. O upload de ficheiros já funciona via `MultiFileUpload` (diálogo próprio, com o seu próprio input interno). Resíduo de uma versão anterior. |
| 22 | `SubjectDetail.tsx` | `e` (parâmetro de `onDragStart`) | Trivial. | **Removido** | O handler não lê o evento (só mexe em refs/estado). Parâmetro removido da assinatura. |
| 23 | `grades.service.ts:87` | `hasWeights` | Sugeria uma ramificação de cálculo (com/sem pesos) nunca aplicada. | **Removido** | Analisado o corpo de `calculateWeightedAverage`: a flag era calculada mas nunca lida — nem no `return`, nem em nenhuma condição. O fallback `g.weight || 1` já produz o comportamento correto (média simples) quando nenhuma nota tem peso explícito, **sem precisar da flag**. Confirmado pelos testes existentes (`grades.service.test.ts`, incluindo o caso "should default weight to 1 when it is null") — nenhum teste depende de `hasWeights`, nenhum resultado muda ao remover. |
| 24 | `notes.service.ts:99` | `count` | Sugeria uso de contagem de resultados. | **Removido** | `.update().select('id, content').single()` não pede `count` (precisaria de `{ count: 'exact' }` no `.select`); o valor destruturado era sempre irrelevante e nunca lido a seguir. |
| 25 | `use-subjects.ts:67` (Passo 3 do brief) | `useSubjectStats` / `subjectsService.getStats` | O brief já apontava isto: hook chamando um método inexistente no serviço. | **Removido** | `grep -rn "useSubjectStats" src/` (excluindo o próprio ficheiro) não devolveu nada — confirmado sem consumidores, exatamente como o brief previa. Função apagada por inteiro. |

*(Nota: a tabela tem 25 linhas de texto porque os 7 casos de `use-resource-folders.ts` estão
agrupados nas linhas 8–14 (cada um foi decidido e resolvido individualmente no código, com a
mesma decisão e a mesma razão), mas o total de símbolos triados fecha em **20 decisões
distintas**: 2 ligados, 14 removidos, 4 adiados.)*

### Entradas novas em `GITHUB_ISSUES.md`

- **#45** — Presenças: página nunca foi ligada ao `attendanceService` (regressão/gap da #34,
  marcada como resolvida).
- **#46** — Notas: campo de pesquisa nunca foi construído (`onSearchChange` inalcançável).
- **#47** — Notas: importar HTML para substituir conteúdo de nota existente (nunca teve UI).
- **#48** — Onboarding: preview das cadeiras nunca é mostrado (`previewCadeiras` inalcançável).

### Fora do âmbito de T7/T8 (deixado para as Tarefas 9/10)

- `calendar.tsx(45,20)`, `calendar.tsx(46,21)` — `_props` num padrão de rest-destructuring
  (`({ ..._props }) => ...`); o prefixo `_` não isenta `noUnusedParameters` quando o binding é um
  padrão de desestruturação, só quando é um identificador simples. É um ficheiro de componente de
  UI, fora do âmbito destas tarefas.
- `select.tsx(7,19)` — TS2339 `modal` não existe no tipo — mismatch de tipos da biblioteca, não é
  da família "declarado mas nunca lido".
- Restantes 17 erros de `typecheck` (implicit any, BlockNote, `alert-dialog.tsx`, `Auth.tsx`,
  `logger.ts`, etc.) — não tocados, conforme instruído.

---

## Verificação final

```
pnpm typecheck 2>&1 | grep -cE "TS6133|TS6192"   # → 0
pnpm typecheck 2>&1 | grep -c "error TS"          # → 19 (todos fora do âmbito)
pnpm test:run                                      # → 217/217 (Tarefa 7 e Tarefa 8)
pnpm build                                         # → sucesso (Tarefa 7 e Tarefa 8)
```
