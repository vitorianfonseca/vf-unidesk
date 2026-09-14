# Fundações — Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIO: usar superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para implementar tarefa a tarefa. Os passos usam checkbox (`- [ ]`) para acompanhamento.

**Objetivo:** Pôr o typecheck a verificar o projeto real, remover toda a IA da app, fechar os 104 erros de tipos que estavam escondidos, e corrigir a documentação para descrever a app que existe.

**Arquitetura:** Três movimentos em sequência deliberada. Primeiro faz-se o compilador falar (o CI fica vermelho de propósito). Depois remove-se a IA com o compilador a apontar cada ponta solta. Só então se fecham os erros, por famílias, com os testes a correr entre famílias. A documentação vem no fim, quando já se sabe o que a app é.

**Tech Stack:** React 18, TypeScript 5.9 (strict), Vite 6, Tailwind 3, shadcn/ui, TanStack Query v5, Supabase (Postgres + Auth + Storage), Vitest + Testing Library, pnpm 9.

**Spec:** `docs/superpowers/specs/2026-09-13-fundacoes-design.md`

## Constrangimentos Globais

- **Gestor de pacotes: pnpm 9.** Nunca `npm` nem `yarn` — o repo tem `pnpm-lock.yaml`.
- **Base de dados: Supabase.** Nenhuma tarefa deste plano altera o schema. Não escrever migrações. O único trabalho do lado do Supabase é limpar `user_metadata` no Auth (Tarefa 11).
- **Nunca usar `as` para calar um erro de tipo.** Um cast que silencia `string | null` esconde exatamente o bug que o compilador acabou de encontrar. Corrigir com guardas, valores por omissão ou tipos corretos.
- **Os 214 testes existentes têm de continuar verdes** ao fim de cada tarefa. Se uma correção os partir, a correção está errada — não o teste.
- **Não tocar nos 226 avisos de lint.** Estão fora de âmbito e só fariam ruído.
- **Não tocar em performance, animação, som, mobile ou integrações.** São os projetos 2, 3 e 4.
- **Idioma do código e dos commits:** mensagens de commit em português, prefixos convencionais (`fix:`, `chore:`, `docs:`, `test:`).
- **Atribuição obrigatória em todos os commits.** Terminar a mensagem com uma linha em branco seguida de uma linha `Co-Authored-By:` — **a que o teu próprio ambiente te indicar**, nomeando o modelo que escreveu o código. As mensagens de commit mostradas em cada tarefa omitem esta linha por brevidade; acrescentar sempre, em todas. Não há uma linha única para o ramo inteiro: cada commit atribui quem o escreveu de facto.

---

## Estrutura de Ficheiros

**Apagados por inteiro:**

| Ficheiro | Linhas | Porquê |
|---|---|---|
| `src/pages/StudyPlan.tsx` | 401 | página `/plano` |
| `src/services/ai/study-plan-ai.service.ts` | 349 | as duas chamadas à API da Anthropic |
| `src/hooks/use-ai-summary.ts` | 82 | código morto, importa módulo inexistente |
| `src/hooks/use-ai-quiz.ts` | 127 | código morto, importa módulo inexistente |
| `src/hooks/use-ai-exercises.ts` | 141 | código morto, importa módulo inexistente |
| `src/lib/ai-settings.ts` | 50 | gestão da chave de API |
| `src/services/study-plan.service.ts` | 23 | persistência em localStorage |
| `src/components/ai/index.ts` | 1 | placeholder vazio |

**Criados:**

| Ficheiro | Responsabilidade |
|---|---|
| `src/hooks/useLanguage.test.tsx` | garante que `t()` não rebenta com chave em falta |
| `src/components/dashboard/AssignmentsTable.test.tsx` | garante que o dashboard sobrevive a `due_date` nulo |
| `scripts/clear-ai-metadata.mjs` | limpa `ai_api_key_claude` do Supabase Auth |

**Modificados:** `package.json`, `.github/workflows/ci.yml`, `src/App.tsx`, `src/components/layout/AppSidebar.tsx`, `src/components/layout/GlobalSearch.tsx`, `src/pages/Settings.tsx`, `src/hooks/useLanguage.tsx`, `src/types/subjects.ts`, `src/components/dashboard/AssignmentsTable.tsx`, `src/components/ClickSpark.jsx` → `.tsx`, `README.md`, `GITHUB_ISSUES.md`, e ~25 ficheiros com imports por usar.

---

## Tarefa 1: Pôr o typecheck a verificar o projeto real

**Ficheiros:**
- Modificar: `package.json` (bloco `scripts`)
- Modificar: `.github/workflows/ci.yml:108`

**Interfaces:**
- Produz: o comando `pnpm typecheck`, usado como porta de verificação em todas as tarefas seguintes deste plano.

**Contexto:** O `tsconfig.json` da raiz tem `"files": []` e delega em project references. `tsc --noEmit` contra esse ficheiro não lê ficheiro nenhum e sai a zero. O projeto real é o `tsconfig.app.json`.

- [ ] **Passo 1: Confirmar que o comando atual não verifica nada**

```bash
pnpm exec tsc --noEmit; echo "saiu com: $?"
```

Esperado: nenhuma saída, `saiu com: 0`. É este o problema.

- [ ] **Passo 2: Confirmar quantos erros existem mesmo**

```bash
pnpm exec tsc -p tsconfig.app.json --noEmit 2>&1 | grep -c "error TS"
```

Esperado: `104`

- [ ] **Passo 3: Acrescentar o script ao `package.json`**

No bloco `scripts`, a seguir a `"lint": "eslint .",`:

```json
    "typecheck": "tsc -p tsconfig.app.json --noEmit",
```

- [ ] **Passo 4: Apontar o CI ao script novo**

Em `.github/workflows/ci.yml`, no job `typecheck`, o passo `Type check` (linha 108):

```yaml
      - name: Type check
        run: pnpm typecheck
```

- [ ] **Passo 5: Verificar que agora falha**

```bash
pnpm typecheck 2>&1 | grep -c "error TS"
```

Esperado: `104`. **O CI vai ficar vermelho — é esse o objetivo desta tarefa.**

- [ ] **Passo 6: Commit**

```bash
git add package.json .github/workflows/ci.yml
git commit -m "fix(ci): typecheck passa a verificar o projeto real

O tsconfig da raiz tem files: [] com project references, por isso
'tsc --noEmit' saía a zero sem ler um único ficheiro. O projeto real é
o tsconfig.app.json, e contra ele são 104 erros.

O CI fica vermelho a partir daqui, de propósito — as tarefas seguintes
precisam de um compilador que fale."
```

---

## Tarefa 2: Remover a IA por inteiro

**Ficheiros:**
- Apagar: os 8 ficheiros listados na secção Estrutura de Ficheiros
- Modificar: `src/App.tsx`, `src/components/layout/AppSidebar.tsx`, `src/components/layout/GlobalSearch.tsx`, `src/pages/Settings.tsx`, `src/hooks/useLanguage.tsx`, `package.json`

**Interfaces:**
- Consome: `pnpm typecheck` (Tarefa 1)
- Produz: uma app sem qualquer dependência de `@anthropic-ai/sdk`. A contagem de erros desce de 104 para 93.

**Contexto:** `study-plan.service.ts` guarda em `localStorage`, não na base de dados. Não existe tabela `study_plan` em migração nenhuma — **não há migrações a escrever e nenhum dado de utilizador se perde.**

- [ ] **Passo 1: Apagar os ficheiros**

```bash
git rm src/pages/StudyPlan.tsx \
       src/services/ai/study-plan-ai.service.ts \
       src/hooks/use-ai-summary.ts \
       src/hooks/use-ai-quiz.ts \
       src/hooks/use-ai-exercises.ts \
       src/lib/ai-settings.ts \
       src/services/study-plan.service.ts \
       src/components/ai/index.ts
```

- [ ] **Passo 2: Deixar o compilador apontar as pontas soltas**

```bash
pnpm typecheck 2>&1 | grep -E "TS2307|TS6133|Cannot find module"
```

Usar esta lista como guia dos passos seguintes.

- [ ] **Passo 3: Limpar o `src/App.tsx`**

Remover a linha 10:

```typescript
import { syncAISettingsFromCloud } from "@/lib/ai-settings";
```

Remover a linha 34:

```typescript
const StudyPlan = lazy(() => import("./pages/StudyPlan"));
```

Remover a linha 50, de dentro do array de prefetch do `RoutePrefetcher`:

```typescript
      import('./pages/StudyPlan');
```

Remover a rota (linha 131):

```typescript
      <Route path="/plano" element={<ProtectedRoute><PageErrorBoundary pageName="Plano de Estudos"><StudyPlan /></PageErrorBoundary></ProtectedRoute>} />
```

Dentro de `ProtectedRoute`, remover o `useEffect` que sincronizava a chave:

```typescript
  // Sync AI settings from Supabase → localStorage once per login
  useEffect(() => {
    if (user?.id) syncAISettingsFromCloud();
  }, [user?.id]);
```

Atenção: se `useEffect` deixar de ser usado em `App.tsx`, remover também do import do React na linha 1. Se `RoutePrefetcher` ainda o usar, manter.

- [ ] **Passo 4: Limpar a navegação**

Em `src/components/layout/AppSidebar.tsx`, remover a linha 70:

```typescript
    { title: t('nav.studyPlan'), url: "/plano", icon: GraduationCap },
```

Em `src/components/layout/GlobalSearch.tsx`, remover a linha 43:

```typescript
  { name: "Plano de Estudos", path: "/plano", icon: GraduationCap },
```

Em ambos, verificar se `GraduationCap` continua a ser usado no ficheiro; se não, remover do import do `lucide-react`.

- [ ] **Passo 5: Remover a chave de tradução**

Em `src/hooks/useLanguage.tsx`, remover a linha 21:

```typescript
  'nav.studyPlan': { pt: 'Planeamento', en: 'Planning' },
```

- [ ] **Passo 6: Remover a secção de IA das Definições**

Em `src/pages/Settings.tsx`:

- Remover o import na linha 28: `import { saveAISettings, getApiKey } from '@/lib/ai-settings';`
- Remover o estado: `aiApiKey`, `setAiApiKey` (l. 67), `showApiKey`, `setShowApiKey` (l. 69), `savedAiApiKey`, e `aiHasUnsavedChanges` (l. 82)
- Remover o handler que chama `saveAISettings` (l. 85-86)
- Remover o bloco JSX inteiro da secção "Inteligência Artificial" (~l. 540 a ~l. 600), do `<div>` que contém o ícone `Bot` até ao fecho da secção
- Do import do `lucide-react` (l. 24), remover `Bot`, `Eye`, `EyeOff` e `ExternalLink` **se** deixarem de ser usados noutro sítio do ficheiro — confirmar com `grep -n "Eye\|ExternalLink\|Bot" src/pages/Settings.tsx` antes de remover cada um

- [ ] **Passo 7: Remover a dependência**

```bash
pnpm remove @anthropic-ai/sdk
```

- [ ] **Passo 8: Verificar que não sobrou nada**

```bash
grep -rn "anthropic\|StudyPlan\|ai-settings\|/plano" src/ || echo "LIMPO"
```

Esperado: `LIMPO`

- [ ] **Passo 9: Verificar a contagem de erros e os testes**

```bash
pnpm typecheck 2>&1 | grep -c "error TS"   # esperado: 93
pnpm test:run                               # esperado: 214 testes verdes
```

- [ ] **Passo 10: Commit**

```bash
git add -A
git commit -m "chore: remover a IA da aplicação

A IA só funcionava com uma chave da API paga, e a subscrição do claude.ai
não dá acesso à API. Sem orçamento para tokens sobra BYOK, que na prática
são zero utilizadores — código que não serve ninguém e ainda carregava a
chave no browser (dangerouslyAllowBrowser, e no user_metadata do Supabase,
logo dentro do JWT).

Volta mais tarde, do lado do servidor. Está tudo no git.

Erros de tipos: 104 -> 93."
```

---

## Tarefa 3: Corrigir o crash em `t()` — `logger` não importado

**Ficheiros:**
- Criar: `src/hooks/useLanguage.test.tsx`
- Modificar: `src/hooks/useLanguage.tsx:1` (import)

**Interfaces:**
- Consome: `pnpm typecheck` (Tarefa 1)
- Produz: `t(chave)` devolve a chave quando não há tradução, sem atirar.

**Contexto:** `src/hooks/useLanguage.tsx:209` chama `logger.warn('Missing translation', { key })`, mas `logger` **não está importado no ficheiro**. Qualquer chave de tradução em falta provoca `ReferenceError: logger is not defined` dentro de `t()`. Como `t()` é usado em praticamente todos os ecrãs, isto derruba a página inteira para o `PageErrorBoundary`.

- [ ] **Passo 1: Escrever o teste que falha**

Criar `src/hooks/useLanguage.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { LanguageProvider, useLanguage } from '@/hooks/useLanguage';

function Probe() {
  const { t } = useLanguage();
  return <span data-testid="saida">{t('chave.que.nao.existe')}</span>;
}

describe('useLanguage', () => {
  it('devolve a própria chave quando não há tradução, em vez de rebentar', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('saida')).toHaveTextContent('chave.que.nao.existe');
  });
});
```

- [ ] **Passo 2: Correr o teste e ver falhar**

```bash
pnpm exec vitest run src/hooks/useLanguage.test.tsx
```

Esperado: FALHA com `ReferenceError: logger is not defined`.

- [ ] **Passo 3: Corrigir o import**

Em `src/hooks/useLanguage.tsx`, a seguir ao import do React (linha 1):

```typescript
import { logger } from '@/lib/logger';
```

Confirmar o nome exato do export antes de escrever:

```bash
grep -n "^export" src/lib/logger.ts
```

Se o export for `default`, usar `import logger from '@/lib/logger';`.

- [ ] **Passo 4: Correr o teste e ver passar**

```bash
pnpm exec vitest run src/hooks/useLanguage.test.tsx
```

Esperado: PASSA.

- [ ] **Passo 5: Verificar que o erro de tipo desapareceu**

```bash
pnpm typecheck 2>&1 | grep useLanguage || echo "SEM ERROS"
```

Esperado: `SEM ERROS`

- [ ] **Passo 6: Commit**

```bash
git add src/hooks/useLanguage.tsx src/hooks/useLanguage.test.tsx
git commit -m "fix(i18n): importar o logger que t() já usava

useLanguage.tsx:209 chamava logger.warn sem o logger estar importado.
Qualquer chave de tradução em falta atirava ReferenceError dentro de t(),
e como t() é usado em quase todos os ecrãs, derrubava a página para o
error boundary."
```

---

## Tarefa 4: Corrigir o crash do dashboard com `due_date` nulo

**Ficheiros:**
- Criar: `src/components/dashboard/AssignmentsTable.test.tsx`
- Modificar: `src/components/dashboard/AssignmentsTable.tsx:39-46,107`

**Interfaces:**
- Consome: `pnpm typecheck` (Tarefa 1)
- Produz: `AssignmentsTable` trata trabalhos sem data de entrega sem atirar.

**Contexto:** `Assignment.due_date` é `string | null` (`src/types/subjects.ts`). O componente passa esse valor a `parseISO()` (l. 39) e a `new Date()` (l. 40, 46) sem guarda. Comprovado em runtime: `parseISO(null)` atira `TypeError: Cannot read properties of null (reading 'split')`. **Um único trabalho sem data de entrega derruba o dashboard inteiro.**

**Decisão de comportamento:** trabalhos sem data não podem ser ordenados por prazo nem ter dias em falta calculados. Ficam **fora** das listas de próximos e concluídos, que são ordenadas por data. Não se inventa uma data por omissão — isso poria um trabalho no sítio errado do prazo.

- [ ] **Passo 1: Escrever o teste que falha**

Criar `src/components/dashboard/AssignmentsTable.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { AssignmentsTable } from '@/components/dashboard/AssignmentsTable';

vi.mock('@/hooks/use-assignments', () => ({
  useAssignments: () => ({
    assignments: [
      {
        id: '1',
        user_id: 'u1',
        subject_id: null,
        title: 'Trabalho sem prazo',
        description: null,
        due_date: null,
        priority: 'medium',
        status: 'pending',
        grade: null,
        max_grade: null,
        is_completed: false,
        created_at: '2026-09-01T00:00:00Z',
        updated_at: '2026-09-01T00:00:00Z',
      },
    ],
    isLoading: false,
  }),
}));

vi.mock('@/hooks/use-subjects', () => ({
  useSubjects: () => ({ subjects: [] }),
}));

describe('AssignmentsTable', () => {
  it('não rebenta quando um trabalho não tem data de entrega', () => {
    expect(() => render(<AssignmentsTable />)).not.toThrow();
  });

  it('mostra o estado vazio quando o único trabalho não tem data', () => {
    render(<AssignmentsTable />);
    expect(screen.queryByText('Trabalho sem prazo')).not.toBeInTheDocument();
  });
});
```

- [ ] **Passo 2: Correr o teste e ver falhar**

```bash
pnpm exec vitest run src/components/dashboard/AssignmentsTable.test.tsx
```

Esperado: FALHA com `TypeError: Cannot read properties of null (reading 'split')`.

- [ ] **Passo 3: Filtrar os trabalhos sem data antes de os usar**

Em `src/components/dashboard/AssignmentsTable.tsx`, substituir os blocos das linhas 37-47:

```typescript
  // Trabalhos sem data não entram nas listas ordenadas por prazo:
  // não é possível calcular dias em falta nem ordená-los.
  // Requer: import type { Assignment } from "@/types/subjects";
  const withDueDate = assignments.filter(
    (a): a is Assignment & { due_date: string } => a.due_date !== null
  );

  const upcomingAssignments = withDueDate
    .filter(a => !a.is_completed && differenceInDays(parseISO(a.due_date), new Date()) >= 0)
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 4);

  const completedAssignments = withDueDate
    .filter(a => a.is_completed)
    .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime())
    .slice(0, 2);
```

- [ ] **Passo 4: Corrigir a linha 107**

Correr `pnpm typecheck 2>&1 | grep AssignmentsTable` para ver o que sobra. A linha 107 usa `format()` ou `parseISO()` sobre `due_date` dentro do `map` das linhas a mostrar. Como agora só se mapeiam elementos de `withDueDate`, o tipo já é `string` — se o erro persistir, é porque a variável mapeada ainda vem de `assignments`; apontá-la a `displayAssignments`.

- [ ] **Passo 5: Correr os testes e ver passar**

```bash
pnpm exec vitest run src/components/dashboard/AssignmentsTable.test.tsx
pnpm typecheck 2>&1 | grep AssignmentsTable || echo "SEM ERROS"
```

Esperado: testes passam, `SEM ERROS`.

- [ ] **Passo 6: Commit**

```bash
git add src/components/dashboard/AssignmentsTable.tsx src/components/dashboard/AssignmentsTable.test.tsx
git commit -m "fix(dashboard): trabalho sem data de entrega derrubava o dashboard

due_date é nullable, mas ia direto para parseISO() e new Date() sem guarda.
parseISO(null) atira TypeError, e o dashboard inteiro caía no error boundary.

Trabalhos sem data ficam fora das listas ordenadas por prazo — não se
inventa uma data por omissão, isso poria o trabalho no sítio errado."
```

---

## Tarefa 5: Alinhar os tipos escritos à mão com o schema do Supabase

**Ficheiros:**
- Modificar: `src/types/subjects.ts` (interfaces `Exam` e `File`)

**Interfaces:**
- Consome: `pnpm typecheck` (Tarefa 1)
- Produz: `Exam` com `grade` e `max_grade`; `File` com `storage_path` e `position`. Resolve 9 erros em `src/pages/Exams.tsx` e `src/services/files.service.ts`.

**Contexto:** O projeto tem **dois** sistemas de tipos: os gerados em `src/integrations/supabase/types.ts` e os escritos à mão em `src/types/subjects.ts`. Os escritos à mão ficaram para trás de duas migrações que já estão aplicadas na base de dados:

- `supabase/migrations/20260309000001_exams_grade.sql` acrescentou `grade numeric(5,2)` e `max_grade numeric(5,2)` a `exams`
- `supabase/migrations/20260302000001_resource_files_position.sql` acrescentou `position INTEGER NOT NULL DEFAULT 0` a `resource_files`

Os tipos gerados já têm `position` (linha 688). Os escritos à mão não. **Não é preciso regenerar nada nem tocar na base de dados** — só pôr as interfaces à frente a dizer a verdade.

- [ ] **Passo 1: Confirmar os erros que esta tarefa deve fechar**

```bash
pnpm typecheck 2>&1 | grep -E "Exams.tsx|files.service.ts"
```

Esperado: erros sobre `grade`, `max_grade`, `storage_path` e `position`.

- [ ] **Passo 2: Acrescentar os campos a `Exam`**

Em `src/types/subjects.ts`, na interface `Exam`, a seguir a `is_completed: boolean;`:

```typescript
  grade: number | null;
  max_grade: number | null;
```

Nullable porque a migração cria as colunas com `default null` — um exame por fazer não tem nota.

- [ ] **Passo 3: Acrescentar o campo a `File`**

Em `src/types/subjects.ts`, na interface `File`, a seguir a `file_size?: number | null;`:

```typescript
  position: number;
```

`position` não é opcional nem nullable: a migração define `NOT NULL DEFAULT 0`.

**NÃO acrescentar `storage_path`** — ver o passo seguinte.

- [ ] **Passo 4: Corrigir o bug do `storage_path`**

`storage_path` **não existe em migração nenhuma** (verificado no pre-flight: `grep -rn storage_path supabase/migrations/` não devolve nada) nem nos tipos gerados. Não é um tipo em falta — é um bug.

`src/services/files.service.ts:137` faz:

```typescript
    const { error: storageError } = await supabase.storage
      .from('subject-files')
      .remove([file.storage_path]);
```

`file.storage_path` é sempre `undefined`. Apagar um ficheiro remove a linha da base de dados e **deixa o blob órfão no Supabase Storage**.

Corrigir para o campo que existe:

```typescript
      .remove([file.file_path]);
```

Antes de aplicar, confirmar no dashboard do Supabase (Table Editor → `files`) que a coluna se chama mesmo `file_path` e não `storage_path` criada à mão fora de migração. Se for `storage_path`, então a coluna existe e falta-lhe migração — nesse caso acrescentar o campo à interface e registar a migração em falta em `GITHUB_ISSUES.md`.

- [ ] **Passo 5: Verificar**

```bash
pnpm typecheck 2>&1 | grep -E "Exams.tsx|files.service.ts" || echo "SEM ERROS"
pnpm test:run
```

- [ ] **Passo 6: Commit**

```bash
git add src/types/subjects.ts src/services/files.service.ts
git commit -m "fix(types): alinhar Exam e File com o schema do Supabase

Os tipos escritos à mão em src/types/subjects.ts ficaram atrás de duas
migrações já aplicadas: exams ganhou grade/max_grade (20260309000001) e
resource_files ganhou position (20260302000001).

Sem alterações ao schema — só as interfaces a dizer a verdade."
```

---

## Tarefa 6: Fechar os restantes erros de `null` e `undefined`

**Ficheiros:**
- Modificar: `src/pages/Assignments.tsx:725,732`, `src/pages/Grades.tsx:619,622,623`, `src/services/academic-events.service.ts:78,93`, `src/services/institutions.service.ts:68,106,135`, `src/utils/seed-demo-data.ts:100,145,164`, `src/services/files.service.ts:73`

**Interfaces:**
- Consome: Tarefas 4 e 5
- Produz: zero erros TS2345, TS2769, TS2322 e TS2352 fora dos ficheiros de teste.

**Contexto:** Restam duas sub-famílias distintas. **Regra em ambas: nunca `as`.** Um cast aqui esconde o bug.

**Sub-família A — narrowing perdido entre chamadas.** `src/pages/Assignments.tsx:725,732` chama `assignmentForm.watch('due_date')` (que devolve `string | undefined`) duas vezes: uma no teste do ternário, outra dentro. O TypeScript não consegue relacionar as duas chamadas, por isso não estreita o tipo. A guarda já existe — só está escrita de forma que o compilador não consegue seguir.

**Sub-família B — tipos escritos à mão contra tipos gerados do Supabase.** `academic-events.service.ts:78,93`, `files.service.ts:73`, `seed-demo-data.ts:100,145,164` e `institutions.service.ts:68,106,135` são todos o mesmo problema: um objeto tipado com uma interface escrita à mão (`AcademicEvent`, `File`, `Institution`, `Course`) é passado a `.insert()` ou `.update()`, que esperam os tipos `Insert`/`Update` gerados do schema. As duas descrições da mesma tabela divergiram — é a mesma doença da Tarefa 5.

- [ ] **Passo 1: Listar o que falta**

```bash
pnpm typecheck 2>&1 | grep -E "TS2345|TS2769|TS2322|TS2352" | grep -v "\.test\."
```

- [ ] **Passo 2: Sub-família A — içar o valor para uma variável**

Em `src/pages/Assignments.tsx`, antes do JSX do seletor de data, declarar uma vez:

```typescript
const dueDate = assignmentForm.watch('due_date');
```

E usar essa variável em vez de repetir o `watch()`:

```tsx
{dueDate
  ? format(parseISO(dueDate), 'PPP', { locale: pt ? ptLocale : enUS })
  : (pt ? 'Selecionar data' : 'Pick a date')}
```

```tsx
selected={dueDate ? parseISO(dueDate) : undefined}
```

Com um só `const`, o compilador estreita `string | undefined` para `string` dentro do ramo verdadeiro. Sem alteração de comportamento — só a guarda escrita de forma legível para o compilador.

- [ ] **Passo 3: Sub-família B — derivar os tipos do schema gerado**

Em cada serviço, derivar os tipos de escrita a partir dos gerados em vez de os inventar. Em `src/services/academic-events.service.ts`:

```typescript
import type { Database } from '@/integrations/supabase/types';

type AcademicEventInsert = Database['public']['Tables']['academic_events']['Insert'];
type AcademicEventUpdate = Database['public']['Tables']['academic_events']['Update'];
```

E usar `AcademicEventInsert` / `AcademicEventUpdate` nas assinaturas de `create()` e `update()`, em vez de `Omit<AcademicEvent, ...>` e `Partial<AcademicEvent>`.

Aplicar o mesmo padrão a `files.service.ts` (tabela `files`), `seed-demo-data.ts` (tabela `folders`) e `institutions.service.ts` (tabelas `institutions` e `courses`).

**Porquê assim:** os tipos gerados vêm do schema real. Derivar deles faz com que a próxima migração que mude uma coluna parta a compilação em vez de partir a app em produção. É o que impede esta família de erros de voltar.

- [ ] **Passo 4: `Grades.tsx` — assinatura de prop**

Em `src/pages/Grades.tsx:622-623`, o erro é `Promise<Grade>` onde se espera `Promise<void>`. A prop está tipada como `() => Promise<void>` e recebe uma função que devolve a nota criada. Envolver a chamada em vez de alargar o tipo da prop:

```typescript
onCreate={async (...args) => { await criarNota(...args); }}
```

Em `Grades.tsx:619`, `Subject[]` não encaixa em `{ id: string; name: string; abbreviation: string }[]` — provavelmente porque `abbreviation` é nullable em `Subject`. Alinhar o tipo da prop com a realidade (`abbreviation: string | null`), não forçar o valor.

- [ ] **Passo 5: Correr os testes a cada ficheiro**

```bash
pnpm test:run   # 214 verdes antes de passar ao ficheiro seguinte
```

- [ ] **Passo 6: Verificar**

```bash
pnpm typecheck 2>&1 | grep -E "TS2345|TS2769|TS2322|TS2352" | grep -v "\.test\." || echo "SEM ERROS"
pnpm test:run
```

- [ ] **Passo 7: Commit**

```bash
git add -A
git commit -m "fix: fechar os erros de null/undefined fora dos testes

Duas causas. Em Assignments.tsx o narrowing perdia-se entre duas chamadas
a watch('due_date') — a guarda existia, só não era legível para o
compilador; içada para um const.

Nos serviços, tipos escritos à mão passados a .insert()/.update() do
Supabase, que esperam os tipos Insert/Update gerados do schema. Passam a
derivar de Database[...] — assim a próxima migração parte a compilação em
vez de partir a app em produção.

Nenhum cast."
```

---

## Tarefa 7: Remover imports por usar

**Ficheiros:**
- Modificar: `src/pages/SubjectDetail.tsx`, `src/pages/Exams.tsx`, `src/pages/Assignments.tsx`, `src/pages/Attendance.tsx`, `src/pages/Settings.tsx`, `src/pages/Onboarding.tsx`, `src/components/subjects/NotesTab.tsx`, `src/components/schedule/EventDialog.tsx`, `src/components/upload/MultiFileUpload.tsx`, `src/services/files.service.ts`, `src/services/grades.service.ts`, `src/services/notes.service.ts`, `src/pages/ErrorBoundary.test.tsx`

**Interfaces:**
- Produz: zero erros TS6133 e TS6192 **de imports**. Os TS6133 de variáveis de estado ficam para a Tarefa 8.

**Contexto:** São ~30 dos 45 erros TS6133. Puramente mecânicos e seguros: um import que ninguém usa não tem comportamento.

**Fronteira com a Tarefa 8 (decidida no pre-flight):** esta tarefa trata **exclusivamente imports** — casos em que o símbolo assinalado é um nome importado no topo do ficheiro. Tudo o resto (parâmetros, setters de `useState`, props, variáveis locais) pertence à Tarefa 8, que os tria um a um. Um `setXxx` por usar **não é código morto — é uma funcionalidade que não funciona**.

Os 24 símbolos que **não** são desta tarefa: `subjectId` (×10), `time`, `day`, `_props` (×2), `pageTitle`, `targetFolderId`, `fileExt`, `hasWeights`, `count`, `previewCadeiras`, `handleSignOut`, `fileInputRef`, `e`, e todos os `set[A-Z]*` e `on[A-Z]*`.

- [ ] **Passo 1: Listar só os erros de import**

```bash
pnpm typecheck 2>&1 | grep -E "TS6133|TS6192" | \
  grep -vE "'(set[A-Z]|on[A-Z]|subjectId|time|day|_props|pageTitle|targetFolderId|fileExt|hasWeights|count|previewCadeiras|handleSignOut|fileInputRef|e)'"
```

Para cada resultado, confirmar que o símbolo aparece mesmo numa linha `import` antes de o apagar.

- [ ] **Passo 2: Remover, ficheiro a ficheiro**

Para cada entrada, apagar o nome da lista de import. Quando o erro é TS6192 (*"All imports in import declaration are unused"*), apagar a declaração de import inteira — é o caso de `src/pages/SubjectDetail.tsx:12` e `:23`.

- [ ] **Passo 3: Verificar que nada se partiu**

```bash
pnpm typecheck 2>&1 | grep -E "TS6133|TS6192" | grep -vE "set[A-Z]" || echo "SEM ERROS"
pnpm test:run
pnpm build
```

`pnpm build` é importante aqui: remover um import a mais só se nota na compilação.

- [ ] **Passo 4: Commit**

```bash
git add -A
git commit -m "chore: remover imports por usar

~30 erros TS6133/TS6192 de imports que ninguém usa. Mecânico e sem
alteração de comportamento. Setters de useState por usar ficam de fora —
esses são funcionalidades por ligar, não código morto."
```

---

## Tarefa 8: Triar os setters e props por usar — funcionalidades por ligar

**Ficheiros:**
- Modificar: `src/pages/Attendance.tsx:21`, `src/pages/SubjectDetail.tsx:140,285`, `src/components/subjects/NotesTab.tsx:87,93,117`, `src/components/upload/MultiFileUpload.tsx:33`, `src/hooks/use-resource-folders.ts` (7 ocorrências), `src/hooks/use-notes.ts:149,163`, `src/hooks/use-folders.ts:59`, `src/components/layout/AppSidebar.tsx:56`, `src/components/schedule/WeekView.tsx:187,283`, `src/hooks/use-subjects.ts:67`

**Interfaces:**
- Produz: zero erros TS6133 e TS2339 restantes, e um registo escrito das funcionalidades que se descobriu não estarem ligadas.

**Contexto — a razão de esta tarefa existir separada da 7:** um `setAttendanceData` que nunca é chamado significa que **os dados de presenças nunca são atualizados**. Um `setIsReadMode` por usar significa que **o modo de leitura nunca se liga**. Apagar o setter faz o erro desaparecer e cimenta a funcionalidade partida. Cada caso tem de ser decidido, não apagado.

Casos a triar:

| Local | O que sugere |
|---|---|
| `Attendance.tsx:21` `setAttendanceData` | presenças nunca são atualizadas |
| `SubjectDetail.tsx:140` `setIsReadMode` | modo de leitura nunca se ativa |
| `SubjectDetail.tsx:285` `fileInputRef` | input de ficheiro sem ligação |
| `NotesTab.tsx:87,93,117` `onSearchChange`, `onUpdateNoteTitle`, `onImportHtml` | três props recebidas e ignoradas |
| `MultiFileUpload.tsx:33` `targetFolderId` | upload pode ignorar a pasta de destino |
| `use-resource-folders.ts` (7×) `subjectId` | parâmetro recebido e ignorado em 7 funções |
| `use-subjects.ts:67` `getStats` | chama método que não existe no serviço |

- [ ] **Passo 1: Listar os casos**

```bash
pnpm typecheck 2>&1 | grep -E "TS6133|TS2339" | grep -E "set[A-Z]|on[A-Z]|Ref|subjectId|getStats|pageTitle|time|day"
```

- [ ] **Passo 2: Decidir caso a caso, e registar**

Para cada um, escolher **uma** de três saídas e anotá-la:

1. **Ligar** — a funcionalidade era para existir e é barata de ligar agora
2. **Remover** — a funcionalidade foi abandonada; remover o setter/prop *e* o resto do que ficou por ligar
3. **Adiar** — é trabalho a sério; remover o código morto, abrir uma entrada em `GITHUB_ISSUES.md` a descrever a funcionalidade em falta

**Nenhum caso pode sair desta tarefa sem uma destas três decisões escrita.**

- [ ] **Passo 3: Tratar o `useSubjectStats`**

`src/hooks/use-subjects.ts:67` chama `subjectsService.getStats(id)`, que **não existe** no serviço. Confirmar que o hook é morto:

```bash
grep -rn "useSubjectStats" src/ | grep -v "use-subjects.ts"
```

Se não devolver nada (é o esperado), apagar a função `useSubjectStats` inteira — nunca foi usada e chamava um método inexistente. Se devolver alguma coisa, então é a saída 1: implementar `getStats` no serviço.

- [ ] **Passo 4: Verificar**

```bash
pnpm typecheck 2>&1 | grep -E "TS6133|TS2339" || echo "SEM ERROS"
pnpm test:run
```

- [ ] **Passo 5: Commit**

```bash
git add -A
git commit -m "fix: triar setters e props por usar

45 erros TS6133 escondiam funcionalidades por ligar, não só código morto:
presenças que nunca se atualizavam, modo de leitura que nunca ligava, três
props ignoradas no NotesTab, subjectId ignorado em 7 funções de pastas.

Cada caso decidido — ligado, removido ou adiado com entrada em
GITHUB_ISSUES.md. Removido também o useSubjectStats, que chamava um
subjectsService.getStats() que nunca existiu."
```

---

## Tarefa 9: `ClickSpark` para TypeScript, e os restantes erros sem família

**Ficheiros:**
- Renomear: `src/components/ClickSpark.jsx` → `src/components/ClickSpark.tsx`
- Modificar: o mesmo ficheiro, para tipar as props
- Modificar: `src/pages/Diagnostic.tsx`, `src/pages/Auth.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/select.tsx`, `src/components/ui/calendar.tsx`, `src/lib/logger.ts`, `src/components/editor/monokai-pro-filter-sun.ts`, `src/services/files.service.test.ts`

**Interfaces:**
- Consome: nada
- Produz: fecha os 17 erros que sobram depois das Tarefas 1-8, deixando apenas os 2 do BlockNote para a Tarefa 10.

**Nota sobre o âmbito (corrigido a meio da execução):** o plano original só atribuía a esta tarefa o erro TS7016 do `ClickSpark`. Os outros 16 erros não tinham tarefa nenhuma, apesar de a Definição de Pronto exigir zero. Esta tarefa passa a cobri-los todos.

**As famílias que restam, e como tratar cada uma:**

| Erro | Ficheiro | Natureza |
|---|---|---|
| TS7016 | `App.tsx:2` (via `ClickSpark.jsx`) | falta de tipos — converter para `.tsx` |
| TS7006 ×5 | `Diagnostic.tsx:25,29,38,44,53` | `prev` implícito nos `setState(prev => ...)` — tipar o estado, e o `prev` segue |
| TS7006 | `alert-dialog.tsx:36` | parâmetro `e` de um handler — tipar com o tipo de evento do React |
| TS2322 | `alert-dialog.tsx:36` | props espalhadas que não encaixam no componente Radix |
| TS2339 + TS2322 | `select.tsx:7,8` | prop `modal` passada ao `Select` do Radix, que não a aceita |
| TS6133 ×2 | `calendar.tsx:45,46` | `_props` num rest element — o prefixo `_` **não** isenta do `noUnusedParameters` quando o binding é desestruturação |
| TS2322 | `logger.ts:194` | `LogLevel` passado onde o Sentry espera `SeverityLevel` — mapear, não castar |
| TS2349 ×2 | `Auth.tsx:180,197` | `currentForm.register` não chamável: união de dois tipos de formulário do react-hook-form |
| TS2741 | `monokai-pro-filter-sun.ts:5` | falta `settings` no tipo `ThemeRegistrationRaw` do Shiki |
| TS2556 | `files.service.test.ts:24` | spread sem tipo de tuplo |

**Cuidado especial com os componentes `ui/`:** `alert-dialog.tsx`, `select.tsx` e `calendar.tsx` vêm do shadcn/ui e são usados em toda a app. Uma correção que mude a assinatura de um deles parte muitos ecrãs de uma vez. Corrigir o tipo, não o comportamento — e correr os testes a cada ficheiro.

**`select.tsx` merece atenção:** a prop `modal` está a ser passada ao `Select` do Radix, que não a declara. Ou a prop nunca fez efeito (e sai), ou devia ir para outro componente da família. Decidir com a documentação do Radix à vista, não por tentativa.

**Contexto:** É o único `.jsx` do projeto. Sem declarações de tipo, `App.tsx` importa-o como `any` implícito, e com `noImplicitAny` isso é erro. As props usadas em `App.tsx` são `sparkColor`, `sparkSize`, `sparkRadius`, `sparkCount`, `duration` e `children`.

- [ ] **Passo 1: Renomear preservando o histórico**

```bash
git mv src/components/ClickSpark.jsx src/components/ClickSpark.tsx
```

- [ ] **Passo 2: Tipar as props**

No topo do ficheiro, acrescentar e aplicar ao componente:

```typescript
import type { ReactNode } from 'react';

interface ClickSparkProps {
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  extraScale?: number;
  children?: ReactNode;
}
```

Ler o ficheiro antes de escrever a interface e incluir **todas** as props que ele usa, não só as seis passadas em `App.tsx` — os valores por omissão do componente revelam as restantes.

- [ ] **Passo 3: Tipar o resto do corpo**

Tipar as refs (`useRef<HTMLCanvasElement | null>(null)`), os handlers de evento e o array de faíscas. Correr `pnpm typecheck` para o compilador guiar.

- [ ] **Passo 4: Verificar**

```bash
pnpm typecheck 2>&1 | grep -E "ClickSpark|App.tsx" || echo "SEM ERROS"
pnpm build
```

- [ ] **Passo 5: Verificar à mão que o efeito continua a funcionar**

```bash
pnpm dev
```

Abrir a app e clicar em qualquer sítio: as faíscas devem aparecer como antes.

- [ ] **Passo 6: Commit**

```bash
git add -A
git commit -m "chore: converter ClickSpark de .jsx para .tsx

Único .jsx do projeto. Sem declarações de tipo, o App.tsx importava-o como
any implícito, o que com noImplicitAny é erro."
```

---

## Tarefa 10: Resolver a duplicação de tipos do BlockNote

**Ficheiros:**
- Modificar: `package.json` (campo `pnpm.overrides`)
- Possivelmente: `pnpm-lock.yaml` (regenerado)

**Interfaces:**
- Produz: fecha os 2 erros em `src/components/editor/BlockEditor.tsx:251,282`.

**Contexto:** `BlockEditor.tsx` falha com *"Two different types with this name exist, but they are unrelated"*. Existem duas instâncias de `@blocknote/core` na árvore de dependências, e os tipos `Block` de cada uma não são compatíveis. **É problema de resolução de dependências, não de código** — não se corrige no editor.

**Esta é a tarefa com mais risco do plano.** Mudar a resolução pode trazer uma versão diferente do editor. É a última das correções de tipos de propósito: se correr mal, isola-se.

- [ ] **Passo 1: Confirmar a duplicação**

```bash
pnpm why @blocknote/core
```

Esperado: mais do que uma versão listada.

- [ ] **Passo 2: Tentar a deduplicação simples primeiro**

```bash
pnpm dedupe
pnpm typecheck 2>&1 | grep BlockEditor || echo "RESOLVIDO"
```

Se resolver, saltar para o passo 5.

- [ ] **Passo 3: Se não resolver, forçar uma só versão**

O `package.json` fixa `@blocknote/core`, `@blocknote/mantine` e `@blocknote/react` todos em `0.47.0`. Acrescentar ao `package.json`, ao nível de topo:

```json
  "pnpm": {
    "overrides": {
      "@blocknote/core": "0.47.0"
    }
  }
```

Depois:

```bash
pnpm install
pnpm typecheck 2>&1 | grep BlockEditor || echo "RESOLVIDO"
```

- [ ] **Passo 4: Se ainda não resolver, parar e reportar**

Não recorrer a `as any` nem a `@ts-expect-error` para fechar estes dois erros. Se a deduplicação não os resolver, o problema é de compatibilidade entre versões do BlockNote e merece investigação própria. Deixar os dois erros, registar em `GITHUB_ISSUES.md`, e seguir — o resto do plano não depende disto.

- [ ] **Passo 5: Verificar o editor à mão**

```bash
pnpm test:run
pnpm build
pnpm dev
```

Abrir uma nota numa cadeira e confirmar: escrever texto, criar um bloco de código, inserir uma imagem. **Este passo não se salta** — mexer em versões do editor sem o abrir é como mudar o motor sem ligar o carro.

- [ ] **Passo 6: Commit**

```bash
git add package.json pnpm-lock.yaml
git commit -m "fix(deps): uma só instância do @blocknote/core

BlockEditor.tsx falhava com 'two different types with this name exist':
havia duas cópias do @blocknote/core na árvore e os tipos Block de cada
uma não eram compatíveis. Problema de resolução, não de código."
```

---

## Tarefa 11: Limpar as chaves de IA do Supabase Auth

**Ficheiros:**
- Criar: `scripts/clear-ai-metadata.mjs`

**Interfaces:**
- Consome: Tarefa 2 (a IA já foi removida do código)
- Produz: nenhum utilizador com `ai_api_key_claude` no `user_metadata`.

**Contexto:** `src/lib/ai-settings.ts` gravava a chave da API em `supabase.auth.updateUser({ data: { ai_api_key_claude, ai_provider } })`. Esses campos vivem no **Supabase Auth**, não numa tabela — não há migração SQL que os apague. E sobrevivem à remoção do código: ficam lá, dentro do JWT de cada utilizador, em cada pedido.

**Requer a `service_role` key**, que tem poderes de administrador. Nunca a commitar, nunca a pôr num ficheiro `.env` versionado, nunca a expor ao cliente.

- [ ] **Passo 1: Ver quantos utilizadores estão afetados**

No SQL Editor do Supabase:

```sql
select count(*)
from auth.users
where raw_user_meta_data ? 'ai_api_key_claude';
```

Se devolver `0`, não é preciso script: saltar para o passo 5 e registar a verificação.

- [ ] **Passo 2: Escrever o script**

Criar `scripts/clear-ai-metadata.mjs`:

```javascript
// Remove ai_api_key_claude e ai_provider do user_metadata de todos os
// utilizadores. Corre uma vez, depois de a IA ter sido removida da app.
//
// Uso:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/clear-ai-metadata.mjs
//
// A service_role key tem poderes de administrador. Nunca a commitar.

import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Faltam SUPABASE_URL e/ou SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

let page = 1;
let limpos = 0;

for (;;) {
  const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
  if (error) {
    console.error('Erro a listar utilizadores:', error.message);
    process.exit(1);
  }
  if (data.users.length === 0) break;

  for (const user of data.users) {
    const meta = user.user_metadata ?? {};
    if (!('ai_api_key_claude' in meta) && !('ai_provider' in meta)) continue;

    delete meta.ai_api_key_claude;
    delete meta.ai_provider;

    const { error: updateError } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: meta,
    });

    if (updateError) {
      console.error(`Falhou para ${user.id}:`, updateError.message);
    } else {
      limpos += 1;
      console.log(`Limpo: ${user.id}`);
    }
  }

  page += 1;
}

console.log(`\nFeito. ${limpos} utilizador(es) limpo(s).`);
```

- [ ] **Passo 3: Correr**

```bash
SUPABASE_URL="https://xxxx.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="..." \
node scripts/clear-ai-metadata.mjs
```

A `service_role` key está no dashboard do Supabase, em Settings → API. **Passar por variável de ambiente na linha de comandos, nunca por ficheiro.**

- [ ] **Passo 4: Confirmar que ficou limpo**

No SQL Editor:

```sql
select count(*)
from auth.users
where raw_user_meta_data ? 'ai_api_key_claude'
   or raw_user_meta_data ? 'ai_provider';
```

Esperado: `0`

- [ ] **Passo 5: Commit**

```bash
git add scripts/clear-ai-metadata.mjs
git commit -m "chore(supabase): script para limpar as chaves de IA do Auth

ai-settings.ts gravava a chave da API no user_metadata, que vive no
Supabase Auth e viaja dentro do JWT. Removido o código, os campos ficavam
lá — não há migração SQL que lhes chegue.

Corre uma vez com a service_role key."
```

---

## Tarefa 12: Pôr a documentação a dizer a verdade

**Ficheiros:**
- Modificar: `README.md`, `GITHUB_ISSUES.md`

**Interfaces:**
- Consome: todas as tarefas anteriores
- Produz: documentação que descreve a app que existe.

- [ ] **Passo 1: Corrigir o README**

Remover:
- A secção **🤖 Gerador de Notas com IA** inteira — nunca existiu código nenhum
- A secção **🤖 Configurar IA** inteira
- A menção a **Tiptap** na secção "Editor de Notas Rico" — o editor é BlockNote
- A linha `| Editor | Tiptap |` da tabela de stack, substituída por `| Editor | BlockNote |`
- A linha `| IA | Google Gemini 1.5 Flash · OpenAI GPT-4o |` da tabela de stack
- As referências a `src/services/ai/` e `components/ai/` na árvore de estrutura do projeto
- A entrada do gerador de IA da tabela de screenshots

Corrigir, na secção **🧪 Testes & Qualidade**:

```bash
# Type check
pnpm typecheck
```

- [ ] **Passo 2: Atualizar o `GITHUB_ISSUES.md`**

Mover para a tabela de resolvidas:
- **#39** — pesquisa global: está implementada em `src/components/layout/GlobalSearch.tsx`
- **#40** — notificações: está implementada em `src/components/layout/NotificationsDropdown.tsx`

Acrescentar às issues abertas as entradas criadas na Tarefa 8 (funcionalidades que se descobriu estarem por ligar), e uma entrada nova:

```markdown
### #45 - IA do lado do servidor
**Labels:** `enhancement`, `future`
A IA foi removida em 2026-09-13 (ver docs/superpowers/specs/2026-09-13-fundacoes-design.md).
Quando voltar, tem de ser do lado do servidor: chave nunca no browser, nunca
no user_metadata. Para documentos longos, pipeline de secções com cache e
ciclo de revisão por secção.
```

- [ ] **Passo 3: Verificação final do projeto inteiro**

```bash
pnpm typecheck    # esperado: sai a 0
pnpm test:run     # esperado: 214 testes (+ os 3 novos), verdes
pnpm build        # esperado: passa
grep -r anthropic dist/assets/ || echo "SDK FORA DO BUNDLE"
grep -rn "Tiptap\|Gemini\|GPT-4o" README.md || echo "README LIMPO"
```

- [ ] **Passo 4: Commit**

```bash
git add README.md GITHUB_ISSUES.md
git commit -m "docs: README e issues a descrever a app que existe

O README prometia editor Tiptap (é BlockNote), providers Gemini e GPT-4o
(nunca existiram no código) e um gerador de notas a partir de PDFs que
nunca foi escrito. Documentava também um comando de typecheck que não
verificava nada.

#39 e #40 estavam listadas como abertas mas há muito implementadas."
```

---

## Definição de Pronto

O projeto está feito quando, em sequência limpa:

```bash
pnpm typecheck    # sai a 0
pnpm test:run     # todos verdes
pnpm build        # passa
```

E ainda:

- `grep -r anthropic dist/assets/` não devolve nada
- a rota `/plano` não existe, e não há entrada na sidebar nem na pesquisa
- o README não menciona Tiptap, Gemini, GPT-4o nem geração de notas
- `select count(*) from auth.users where raw_user_meta_data ? 'ai_api_key_claude'` devolve `0`
- cada funcionalidade descoberta por ligar na Tarefa 8 tem decisão escrita: ligada, removida, ou com entrada em `GITHUB_ISSUES.md`
