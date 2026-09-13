# Projeto 1 — Fundações: pôr a app a dizer a verdade

**Data:** 2026-09-13
**Estado:** design aprovado, à espera de plano de implementação
**Base:** `de5f3ca` (main)

---

## Porque é que este projeto existe

A avaliação do Unidesk revelou que os sinais de qualidade da app estavam a mentir.

O README anuncia um editor Tiptap, providers Gemini e GPT-4o, e um gerador de
notas de estudo a partir de PDFs. Nada disso existe no código. O CI corre um
passo chamado "Type Check" que não verifica um único ficheiro. E três hooks de
IA importam quatro módulos que nunca foram escritos.

Enquanto isto se mantiver, qualquer trabalho novo assenta em areia: o compilador
não avisa de nada, o CI passa a verde por omissão, e a documentação descreve uma
app diferente da que está no disco. Este projeto não acrescenta funcionalidades.
Faz com que os sinais voltem a corresponder à realidade.

---

## Diagnóstico que motivou o projeto

### O typecheck não verifica nada

O `tsconfig.json` da raiz tem `"files": []` e delega em project references. O
comando documentado no README e usado no CI é:

```bash
pnpm exec tsc --noEmit
```

Num tsconfig solution-style com `files: []`, esse comando não analisa ficheiro
nenhum e sai a zero. O projeto real é o `tsconfig.app.json`. Ao correr contra
ele:

```bash
pnpm exec tsc -p tsconfig.app.json --noEmit   # 104 erros
```

### Funcionalidades de IA prometidas que não existem

| Módulo importado | Importado por | Existe? |
|---|---|---|
| `@/services/ai/ai-provider.service` | os três hooks abaixo | não |
| `@/services/ai/summaries.service` | `hooks/use-ai-summary.ts` | não |
| `@/services/ai/quizzes.service` | `hooks/use-ai-quiz.ts` | não |
| `@/services/ai/exercises.service` | `hooks/use-ai-exercises.ts` | não |

Os três hooks não são importados por nenhum ecrã. São ~350 linhas de código
morto a apontar para vazio, que o CI nunca apanhou pela razão acima.

### A única IA real

`src/pages/StudyPlan.tsx` (rota `/plano`) chama
`src/services/ai/study-plan-ai.service.ts`, que faz duas chamadas à API da
Anthropic:

- `generateStudyPlan()` — linha 246
- `revisePlan()` — linha 287

Ambas com `new Anthropic({ apiKey, dangerouslyAllowBrowser: true })` e o modelo
`claude-sonnet-4-6`. A chave é lida de `localStorage` e gravada também no
`user_metadata` do Supabase — ou seja, viaja dentro do JWT.

### Documentação desatualizada

- README: promete Tiptap (o código usa BlockNote), Gemini e GPT-4o (o código só
  conhece Claude), e um gerador de notas a partir de PDFs que não existe.
- `GITHUB_ISSUES.md`: lista #39 (pesquisa global) e #40 (notificações) como
  abertas. Ambas estão implementadas — `GlobalSearch.tsx` e
  `NotificationsDropdown.tsx`.

---

## Decisões tomadas

### A IA sai por completo, e volta mais tarde feita de raiz

O plano de estudos funciona, mas só para quem tenha uma chave da API da Anthropic
com créditos comprados. Uma subscrição do claude.ai não dá acesso à API — são
produtos faturados à parte.

Sem orçamento para tokens, o modelo "o dono paga com quota por utilizador" está
fora. Sobra BYOK (cada utilizador traz a sua chave), que na prática significa
zero utilizadores: estudantes não criam contas na consola da Anthropic.

Portanto o código de IA não serve ninguém, e em troca carrega um buraco de
segurança e peso no bundle. Sai agora. Fica registado como projeto futuro e
recuperável por `git revert` — quando houver condições, volta do lado do
servidor, sem chave no browser.

**Consequência:** o projeto de segurança que estava previsto a seguir dissolve-se
quase por inteiro. Removida a IA, não há chave para proteger, não há Edge
Function para escrever, não há tabela encriptada.

### O gerador de notas a partir de PDFs não se constrói

Foi avaliado e rejeitado por economia, não por viabilidade técnica.

Para referência futura: a causa de resumos incompletos em PDFs grandes não é o
contexto (1M de tokens acomoda ~300 páginas com folga; a API lê PDFs nativamente
até 600 páginas) mas a saída — uma única resposta não consegue dar tratamento
proporcional a centenas de páginas. A solução seria um pipeline: extrair a
estrutura, gerar secção a secção com o documento em cache, costurar, e oferecer
revisão por secção. Custo estimado ~$1,70 por PDF de 300 páginas em Sonnet 5.

Não se faz porque o utilizador já produz esses resumos sem custo marginal numa
subscrição que já paga.

---

## Âmbito

### Entra

1. Pôr o typecheck a verificar o projeto real, no `package.json` e no CI
2. Remover toda a IA da aplicação
3. Fechar os 104 erros de tipos
4. Corrigir README e `GITHUB_ISSUES.md`

### Fica de fora

- Bundle e performance (Shiki, `SubjectDetail`, precache da PWA) — projeto 2
- Animação, som e mobile — projeto 3
- Integrações externas — projeto 4
- Auditoria de segurança — não foi feita e não está neste âmbito. As 6 migrações
  com políticas RLS, as storage policies e o `Admin.tsx` não foram revistos.
  Recomenda-se auditoria própria antes de haver utilizadores reais.
- Os 226 avisos de lint (maioritariamente `any`) — não bloqueiam nada e seriam
  ruído a competir com os erros de tipos

---

## Design

A ordem é deliberada: **fazer o typecheck falhar antes de remover a IA.** Assim a
remoção não é às cegas — o compilador aponta cada ponta solta, em vez de ficarem
importações órfãs descobertas semanas depois.

### 1.1 — Pôr o typecheck a funcionar

Acrescentar ao `package.json`:

```json
"typecheck": "tsc -p tsconfig.app.json --noEmit"
```

O workflow do CI (`.github/workflows/ci.yml:108`, no job `typecheck`) passa a
chamar `pnpm typecheck` em vez de `pnpm exec tsc --noEmit`. O README é corrigido
no passo 1.4 para documentar o comando certo.

Ao fim deste passo o CI fica **vermelho**, com 104 erros. É o resultado
pretendido: o passo seguinte precisa de um compilador que fale.

### 1.2 — Remover a IA

**Apagar:**

| Ficheiro | Linhas | Nota |
|---|---|---|
| `src/pages/StudyPlan.tsx` | 401 | a página `/plano` |
| `src/services/ai/study-plan-ai.service.ts` | 349 | as duas chamadas à API |
| `src/hooks/use-ai-summary.ts` | 82 | código morto |
| `src/hooks/use-ai-quiz.ts` | 127 | código morto |
| `src/hooks/use-ai-exercises.ts` | 141 | código morto |
| `src/lib/ai-settings.ts` | 50 | gestão da chave |
| `src/services/study-plan.service.ts` | 23 | persistência em localStorage |
| `src/components/ai/` | — | placeholder vazio |

**Editar:**

| Ficheiro | O quê |
|---|---|
| `src/App.tsx` | import lazy do `StudyPlan` (l. 34), prefetch (l. 50), rota `/plano` (l. 131), import de `syncAISettingsFromCloud` (l. 10) e o `useEffect` que o chama |
| `src/components/layout/AppSidebar.tsx` | entrada de navegação (l. 70) |
| `src/components/layout/GlobalSearch.tsx` | entrada de pesquisa (l. 43) |
| `src/pages/Settings.tsx` | secção "Inteligência Artificial" (~l. 540-600), imports `saveAISettings`/`getApiKey`, estado `aiApiKey`/`showApiKey`/`savedAiApiKey`, e o ícone `Bot` se ficar sem uso |
| `src/hooks/useLanguage.tsx` | chave de tradução `nav.studyPlan` (PT e EN) |
| `package.json` | dependência `@anthropic-ai/sdk` |

**Sem migrações de base de dados.** `study-plan.service.ts` guarda os planos em
`localStorage`; não existe tabela `study_plan` em migração nenhuma. Nenhum dado
de utilizador se perde.

**Higiene de dados:** utilizadores que tenham guardado uma chave têm
`ai_api_key_claude` e `ai_provider` no `user_metadata` do Supabase. Esses campos
sobrevivem à remoção do código. Deve ser escrito um script de limpeza, ou no
mínimo registada a dívida.

### 1.3 — Fechar os 104 erros de tipos

Três famílias, com tratamentos diferentes:

**Datas `string | null`** — `AssignmentsTable.tsx` e semelhantes passam valores
possivelmente nulos a `new Date()` e a funções que exigem `string`. São bugs
reais: uma data nula em produção rebenta a linha. Corrigem-se com guardas
explícitas e estados vazios, **não com casts** — um `as string` aqui esconde
exatamente o bug que o compilador acabou de encontrar.

**`ClickSpark.jsx`** — único `.jsx` do projeto, sem declarações de tipo.
Converte-se para `.tsx` com as props tipadas (`sparkColor`, `sparkSize`,
`sparkRadius`, `sparkCount`, `duration`, `children`).

**BlockNote com duas cópias de tipos** — `BlockEditor.tsx` falha porque existem
duas instâncias de `@blocknote/core` na árvore de dependências e os tipos com o
mesmo nome não são compatíveis entre si. É problema de resolução de
dependências, não de código. Resolve-se no `pnpm` (`overrides`/`resolutions` ou
deduplicação), não no editor.

### 1.4 — Documentação verdadeira

**README** — remover: editor Tiptap (é BlockNote), providers Gemini e GPT-4o,
gerador de notas a partir de PDFs, secção "Configurar IA", linha de IA na tabela
de stack. Corrigir o comando de typecheck. Remover `src/services/ai/` e
`components/ai/` da árvore de estrutura.

**`GITHUB_ISSUES.md`** — mover #39 e #40 para resolvidas. Acrescentar entrada a
registar a remoção da IA e a intenção de a reconstruir do lado do servidor.

---

## Verificação

O projeto está feito quando, em sequência:

```bash
pnpm typecheck    # sai a 0
pnpm test:run     # 214 testes, 17 ficheiros, verdes
pnpm build        # passa
```

E ainda:

- `grep -r anthropic dist/assets/` não devolve nada — o SDK saiu mesmo do bundle
- nenhuma rota `/plano` responde, e a entrada desapareceu da sidebar e da pesquisa
- o README não menciona Tiptap, Gemini, GPT-4o nem geração de notas

---

## Riscos

**Os 104 erros podem esconder bugs de comportamento.** Corrigir um `string |
null` pode revelar que um ecrã dependia silenciosamente do valor nulo. Os 214
testes existentes são a rede, mas não cobrem tudo — cobrem serviços e alguns
componentes, não os ecrãs todos. Mitigação: corrigir por família, correndo os
testes a cada família, e não em bloco.

**A deduplicação do BlockNote pode mexer no editor.** Alterar resolução de
dependências pode trazer uma versão diferente para a árvore. Mitigação: verificar
o editor a funcionar à mão depois desse passo específico, e tratá-lo como o
último dos três — se correr mal, isola-se.

---

## Projetos seguintes

**2 · Peso e velocidade.** `SubjectDetail` pesa 2,15 MB (642 kB gzip) e o
precache da PWA 13,9 MB, sobretudo por o Shiki carregar ~40 gramáticas de
linguagens (`emacs-lisp` 780 kB, `cpp` 626 kB, `wasm` 622 kB, `wolfram` 262 kB).

**3 · Camada sensorial e mobile.** O `tailwind.config.ts` define 14 keyframes
bem pensados, mas na prática só se usam `animate-fade-in` (24 ocorrências) e
`animate-float` (6). Não há biblioteca de animação — logo sem transições de
página, layout animations ou gestos. Som: nenhum. Mobile: 174 utilitários
responsivos espalhados por 110 componentes, o que na prática é uma app de
secretária.

**4 · Integrações.** Hoje só existe iCal, read-only, com o URL em `localStorage`.
Falta Google Calendar, Moodle, export (PDF/CSV/ICS) e partilha.

**Futuro · IA do lado do servidor.** Quando houver condições económicas.
Requisitos herdados desta decisão: chave nunca no browser, nunca no
`user_metadata`; pipeline de secções com cache para documentos longos; ciclo de
revisão por secção, à imagem do `revisePlan()` que existia no plano de estudos.
