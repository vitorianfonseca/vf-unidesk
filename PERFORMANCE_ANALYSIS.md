# 🚀 Análise de Performance - VF UNIDESK

**Data da Análise:** 2026-01-31
**Estado:** Interface com lag/travamentos significativos
**Prioridade:** 🔴 CRÍTICA

---

## 📊 Resumo Executivo

O site apresenta problemas de performance críticos que causam lag e travamentos na interface. A análise identificou **8 problemas críticos** e **6 problemas de alta prioridade** que afetam diretamente a experiência do utilizador.

**Principais Causas:**
- ❌ Ausência de memoização em componentes grandes
- ❌ Re-renderizações em cascata
- ❌ Filtros repetidos em loops (110+ operações por render)
- ❌ Falta de virtualização em listas
- ❌ 30+ estados individuais em componentes complexos

**Impacto Estimado das Otimizações:** 5-10x melhoria na fluidez

---

## 🔴 PROBLEMAS CRÍTICOS

### 1. Schedule.tsx - Re-computações Caras em Cada Render

**Arquivo:** `src/pages/Schedule.tsx`
**Linhas:** 47-93
**Severidade:** 🔴 CRÍTICA

**Problema:**
```typescript
// Linhas 47-93
const syncedEvents = useMemo(() => {
  // Filtra e mapeia TODOS os exams com operações de data caras
  const examEvents = exams
    .filter(exam => exam.date)
    .map(exam => {
      const examDate = parseISO(exam.date);  // ❌ Caro
      const daysUntil = differenceInDays(examDate, today);  // ❌ Caro
      const timeStr = format(examDate, 'HH:mm');  // ❌ Caro
      // ...
    });

  // Filtra e mapeia TODOS os assignments
  const assignmentEvents = assignments
    .filter(assignment => assignment.due_date)
    .map(assignment => {
      // ... operações similares caras
    });

  return [...events, ...examEvents, ...assignmentEvents];  // ❌ Nova array cada vez
}, [events, exams, assignments, language, subjects]);
```

**Impacto:**
- Executa em CADA mudança de: events, exams, assignments, language, subjects
- Operações de data são computacionalmente caras
- Causa lag ao navegar no calendário

**Solução:**
```typescript
// Separar em memos independentes
const examEvents = useMemo(() => {
  return exams
    .filter(exam => exam.date)
    .map(exam => {
      // ... processamento
    });
}, [exams, subjects, language]);

const assignmentEvents = useMemo(() => {
  return assignments
    .filter(assignment => assignment.due_date)
    .map(assignment => {
      // ... processamento
    });
}, [assignments, subjects]);

const syncedEvents = useMemo(() =>
  [...events, ...examEvents, ...assignmentEvents],
  [events, examEvents, assignmentEvents]
);
```

**Ganho Estimado:** 3-5x melhoria em Schedule

---

### 2. WeekView.tsx - 110 Filtros por Render

**Arquivo:** `src/components/schedule/WeekView.tsx`
**Linhas:** 37-48, 92-201
**Severidade:** 🔴 CRÍTICA

**Problema:**
```typescript
// Linhas 37-48 - Funções inline criadas a cada render
const getClassesStartsAt = (dayIndex: number, time: string) => {
  return syncedEvents.filter(event =>  // ❌ Filtra TODOS os eventos
    event.type === 'class' &&
    event.dayOfWeek === dayIndex &&
    event.startTime === time
  );
};

const getEventsStartingAt = (dayIndex: number, time: string) => {
  return syncedEvents.filter(event =>  // ❌ Filtra TODOS os eventos novamente
    event.type !== 'class' &&
    // ...
  );
};

// Linhas 92-201 - Nested loops
timeSlots.map((time) =>  // 11 slots
  [0, 1, 2, 3, 4].map((dayIndex) => {  // 5 dias
    const classes = getClassesStartsAt(dayIndex, time);  // ❌ Filter #1
    const otherEvents = getEventsStartingAt(dayIndex, time);  // ❌ Filter #2
    // ... render
  })
)
// Total: 11 × 5 × 2 = 110 filtros por render!
```

**Impacto:**
- 110 operações de filtro por render
- Cada filtro itera sobre TODOS os syncedEvents
- Com 100 eventos, são 11,000 iterações por render
- Causa lag significativo ao mudar semana

**Solução:**
```typescript
// Pré-computar eventos por posição
const eventsByPosition = useMemo(() => {
  const map = new Map<string, AcademicEvent[]>();

  syncedEvents.forEach(event => {
    if (event.type === 'class' && event.dayOfWeek !== undefined) {
      const key = `class-${event.dayOfWeek}-${event.startTime}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(event);
    } else if (event.start) {
      const eventDate = parseISO(event.start);
      const dayIndex = getDay(eventDate);
      const time = format(eventDate, 'HH:mm');
      const key = `event-${dayIndex}-${time}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(event);
    }
  });

  return map;
}, [syncedEvents]);

// Usar o map em vez de filter
const getClassesAt = (dayIndex: number, time: string) =>
  eventsByPosition.get(`class-${dayIndex}-${time}`) || [];

const getEventsAt = (dayIndex: number, time: string) =>
  eventsByPosition.get(`event-${dayIndex}-${time}`) || [];
```

**Ganho Estimado:** 10x melhoria em WeekView

---

### 3. SubjectDetail.tsx - 30+ Estados + Zero Memoização

**Arquivo:** `src/pages/SubjectDetail.tsx`
**Linhas:** 85-176, 1230-1502
**Severidade:** 🔴 CRÍTICA

**Problema 1: Excesso de Estados**
```typescript
// Linhas 85-176 - 30+ useState individuais
const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
const [showAttendance, setShowAttendance] = useState(false);
const [showGrades, setShowGrades] = useState(false);
const [showExams, setShowExams] = useState(false);
// ... +26 mais estados
```

**Problema 2: Componentes Filhos Sem Memo**
```typescript
// Linhas 1230-1286 - NoteItem sem React.memo
const NoteItem = ({ note, isSelected, onSelect, onDelete }: NoteItemProps) => {
  // Re-renderiza TODA vez que SubjectDetail re-renderiza
  // Com 50 notas, são 50 re-renders desnecessários
};

// Linhas 1289-1404 - FolderItem recursivo sem memo
const FolderItem = ({ folder, depth, ... }: FolderItemProps) => {
  // Árvore INTEIRA re-renderiza ao editar UMA nota
  // Re-renderizações em cascata
};

// Linhas 1407-1502 - ResourceFolderItem recursivo sem memo
const ResourceFolderItem = ({ folder, depth, ... }) => {
  // Mesma situação
};
```

**Impacto:**
- Qualquer mudança de estado causa re-render de TUDO
- Árvores de pastas re-renderizam completamente
- Interface trava ao interagir com notas/ficheiros

**Solução:**
```typescript
// 1. Memoizar componentes filhos
const NoteItem = React.memo(({ note, isSelected, onSelect, onDelete }: NoteItemProps) => {
  // ... código existente
});

const FolderItem = React.memo(({ folder, depth, ... }: FolderItemProps) => {
  // ... código existente
});

const ResourceFolderItem = React.memo(({ folder, depth, ... }) => {
  // ... código existente
});

// 2. Consolidar estados relacionados
const [uiState, setUiState] = useState({
  deleteConfirmOpen: false,
  showAttendance: false,
  showGrades: false,
  showExams: false,
  // ...
});

// Ou usar useReducer para estados complexos
const [state, dispatch] = useReducer(subjectDetailReducer, initialState);
```

**Ganho Estimado:** 5-8x melhoria em SubjectDetail

---

### 4. MonthView.tsx - 126 Filtros por Render

**Arquivo:** `src/components/schedule/MonthView.tsx`
**Linhas:** 30-40, 65-138
**Severidade:** 🔴 CRÍTICA

**Problema:**
```typescript
// Linhas 30-40 - Funções inline
const getEventsForDay = (date: Date) => {
  return syncedEvents.filter(event =>  // ❌ Filtra TODOS
    event.start && isSameDay(parseISO(event.start), date)
  );
};

const getTasksForDay = (date: Date) => {
  return tasks.filter(task =>  // ❌ Filtra TODOS
    task.dueDate && isSameDay(new Date(task.dueDate), date)
  );
};

// Linhas 65-138 - Renderiza até 42 dias (6 semanas)
days.map(date => {
  const dayEvents = getEventsForDay(date);  // ❌ Filter #1
  const dayTasks = getTasksForDay(date);    // ❌ Filter #2
  // ...
});
// Total: 42 dias × 2 filtros = 84 filtros
// Mais duplicados = ~126 operações por render
```

**Impacto:**
- Vista mensal extremamente lenta
- Lag ao mudar de mês

**Solução:**
```typescript
const eventsByDay = useMemo(() => {
  const map = new Map<string, AcademicEvent[]>();

  syncedEvents.forEach(event => {
    if (event.start) {
      const dateKey = format(parseISO(event.start), 'yyyy-MM-dd');
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(event);
    }
  });

  return map;
}, [syncedEvents]);

const tasksByDay = useMemo(() => {
  const map = new Map<string, Task[]>();

  tasks.forEach(task => {
    if (task.dueDate) {
      const dateKey = format(new Date(task.dueDate), 'yyyy-MM-dd');
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(task);
    }
  });

  return map;
}, [tasks]);

// Usar os maps
const getEventsForDay = (date: Date) =>
  eventsByDay.get(format(date, 'yyyy-MM-dd')) || [];

const getTasksForDay = (date: Date) =>
  tasksByDay.get(format(date, 'yyyy-MM-dd')) || [];
```

**Ganho Estimado:** 8-10x melhoria em MonthView

---

### 5. Schedule.tsx - weekDays Não Memoizado

**Arquivo:** `src/pages/Schedule.tsx`
**Linhas:** 114, 248-265
**Severidade:** 🔴 CRÍTICA

**Problema:**
```typescript
// Linha 114 - Criado a cada render
const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));

// Linhas 248-265 - useCallback quebrado
const handleEventDrop = useCallback(
  (eventId: string, newDayIndex: number, newTime: string) => {
    // Usa weekDays que muda a cada render
    const newDate = weekDays[newDayIndex];  // ❌ Dependência não declarada
    // ...
  },
  [syncedEvents, /* weekDays FALTA aqui! */]
);
```

**Impacto:**
- `handleEventDrop` re-criado a cada render
- Componentes filhos que recebem este handler re-renderizam desnecessariamente

**Solução:**
```typescript
// Memoizar weekDays
const weekDays = useMemo(() =>
  Array.from({ length: 5 }, (_, i) => addDays(weekStart, i)),
  [weekStart]
);

// Adicionar à dependências do useCallback
const handleEventDrop = useCallback(
  (eventId: string, newDayIndex: number, newTime: string) => {
    const newDate = weekDays[newDayIndex];
    // ...
  },
  [syncedEvents, weekDays]  // ✅ Dependência correta
);
```

**Ganho Estimado:** 2x melhoria

---

### 6. BlockNoteEditor.tsx - Operações Pesadas em Cada Keystroke

**Arquivo:** `src/components/editor/BlockNoteEditor.tsx`
**Linhas:** 99-169
**Severidade:** 🟠 ALTA

**Problema:**
```typescript
// Linhas 99-120 - Função recursiva
const extractHeadings = (blocks: Block[]): Heading[] => {
  const headings: Heading[] = [];
  blocks.forEach((block) => {
    if (block.type === "heading") {
      headings.push({
        id: block.id,
        text: block.content?.[0]?.text || "",
        level: block.props.level || 1,
      });
    }
    if (block.children && block.children.length > 0) {
      headings.push(...extractHeadings(block.children));  // ❌ Recursão
    }
  });
  return headings;
};

// Linha 135 - Chamado em CADA onChange
useEffect(() => {
  if (editor && autosaveEnabled) {
    const blocks = editor.document;
    const extracted = extractHeadings(blocks);  // ❌ Percorre documento TODO
    setHeadings(extracted);

    const saveContent = async () => {
      // Debounced save
    };

    const timeoutId = setTimeout(saveContent, 300);  // Ainda executa muito
    return () => clearTimeout(timeoutId);
  }
}, [editor?.document, autosaveEnabled]);
```

**Impacto:**
- Lag perceptível ao escrever em documentos grandes
- CPU alta durante digitação

**Solução:**
```typescript
// Otimizar para só extrair quando headings mudam
const headings = useMemo(() => {
  if (!editor) return [];

  // Filtrar só blocos heading primeiro
  const headingBlocks = editor.document.filter(b => b.type === 'heading');

  // Processar só se headings mudaram
  return extractHeadings(headingBlocks);
}, [editor?.document.filter(b => b.type === 'heading')]);

// Ou aumentar debounce para 500-800ms
```

**Ganho Estimado:** 3x melhoria na escrita

---

### 7. ExamsTable.tsx - Lookups Lineares Repetidos

**Arquivo:** `src/components/dashboard/ExamsTable.tsx`
**Linhas:** 27-29, 101
**Severidade:** 🟠 ALTA

**Problema:**
```typescript
// Linhas 27-29 - Linear search O(n)
const getSubject = (subjectId: string | null) => {
  return subjects.find((s) => s.id === subjectId);  // ❌ O(n) para cada exam
};

// Linha 101 - Chamado para CADA exam
upcomingExams.map((exam) => {
  const subject = getSubject(exam.subject_id);  // ❌ Find repetido
  // ...
});
```

**Impacto:**
- Com 20 subjects × 50 exams = 1000 iterações
- Escala mal: O(n × m)

**Solução:**
```typescript
// Criar Map O(1) lookup
const subjectsMap = useMemo(() =>
  new Map(subjects.map(s => [s.id, s])),
  [subjects]
);

const getSubject = (subjectId: string | null) =>
  subjectId ? subjectsMap.get(subjectId) : undefined;
```

**Ganho Estimado:** 5-10x melhoria com muitos subjects/exams

---

### 8. DashboardLayout.tsx - Inline Handlers

**Arquivo:** `src/components/layout/DashboardLayout.tsx`
**Linhas:** 26-34
**Severidade:** 🟠 ALTA

**Problema:**
```typescript
// Linhas 26-34 - Funções inline
<AppSidebar
  onToggle={() => {  // ❌ Nova função cada render
    const newValue = !sidebarCollapsed;
    localStorage.setItem("sidebarCollapsed", String(newValue));
    setSidebarCollapsed(newValue);
  }}
  onWidthChange={(width) => {  // ❌ Nova função cada render
    localStorage.setItem("sidebarWidth", String(width));
    setSidebarWidth(width);
  }}
/>
```

**Impacto:**
- AppSidebar re-renderiza sempre, mesmo com React.memo

**Solução:**
```typescript
const handleToggle = useCallback(() => {
  const newValue = !sidebarCollapsed;
  localStorage.setItem("sidebarCollapsed", String(newValue));
  setSidebarCollapsed(newValue);
}, [sidebarCollapsed]);

const handleWidthChange = useCallback((width: number) => {
  localStorage.setItem("sidebarWidth", String(width));
  setSidebarWidth(width);
}, []);

<AppSidebar
  onToggle={handleToggle}
  onWidthChange={handleWidthChange}
/>
```

**Ganho Estimado:** 2x melhoria

---

## 🟡 PROBLEMAS DE MÉDIA PRIORIDADE

### 9. Falta de Virtualização em Listas

**Arquivos Afetados:**
- `src/pages/SubjectDetail.tsx` (linhas 709-772: lista de notas)
- `src/pages/SubjectDetail.tsx` (linhas 876-911: árvore de recursos)

**Problema:**
- Todas as notas renderizam de uma vez (sem lazy loading)
- Toda a árvore de ficheiros renderiza de uma vez

**Impacto:**
- Com 100+ notas, performance degrada significativamente
- Com pastas profundas, DOM fica pesado

**Solução:**
```bash
npm install @tanstack/react-virtual
```

```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

const notesVirtualizer = useVirtualizer({
  count: notes.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 80, // altura estimada de cada item
});

// Renderizar só items visíveis
notesVirtualizer.getVirtualItems().map(virtualItem => {
  const note = notes[virtualItem.index];
  return <NoteItem key={note.id} note={note} />;
});
```

**Ganho Estimado:** 5-10x com muitas notas

---

### 10. Real-time Subscriptions - Invalidações Excessivas

**Arquivos:**
- `src/hooks/use-subjects.ts` (linhas 16-31)
- `src/hooks/use-exams.ts` (linhas 16-31)
- `src/hooks/use-assignments.ts` (linhas 16-31)

**Problema:**
```typescript
// Cada hook invalida TODAS as queries em QUALQUER mudança
supabase
  .channel('subjects')
  .on('postgres_changes', { ... }, () => {
    queryClient.invalidateQueries({ queryKey: ['subjects'] });  // ❌ Muito amplo
  });
```

**Impacto:**
- Re-fetches desnecessários
- Pode causar "waterfall" de requests

**Solução:**
```typescript
// Invalidar só o item específico
.on('postgres_changes', { ... }, (payload) => {
  if (payload.eventType === 'UPDATE') {
    queryClient.invalidateQueries({
      queryKey: ['subjects', payload.new.id]  // ✅ Específico
    });
  }
});
```

---

## 📋 CHECKLIST DE OTIMIZAÇÃO

### Sprint 1: Performance Crítica (2-4 horas)

- [ ] **Schedule.tsx**
  - [ ] Separar `syncedEvents` em memos independentes
  - [ ] Memoizar `weekDays`
  - [ ] Adicionar useCallback aos handlers

- [ ] **WeekView.tsx**
  - [ ] Criar `eventsByPosition` Map
  - [ ] Substituir filtros por lookups no Map
  - [ ] Memoizar funções auxiliares

- [ ] **MonthView.tsx**
  - [ ] Criar `eventsByDay` Map
  - [ ] Criar `tasksByDay` Map
  - [ ] Substituir filtros por lookups

- [ ] **SubjectDetail.tsx**
  - [ ] Adicionar React.memo em `NoteItem`
  - [ ] Adicionar React.memo em `FolderItem`
  - [ ] Adicionar React.memo em `ResourceFolderItem`

- [ ] **ExamsTable.tsx**
  - [ ] Criar `subjectsMap` para lookups O(1)

- [ ] **DashboardLayout.tsx**
  - [ ] Envolver handlers em useCallback

### Sprint 2: Melhorias de Longo Prazo

- [ ] Instalar `@tanstack/react-virtual`
- [ ] Virtualizar lista de notas em SubjectDetail
- [ ] Virtualizar lista de recursos
- [ ] Considerar virtualização em calendário mensal
- [ ] Otimizar real-time subscriptions
- [ ] Adicionar React.lazy para code splitting

---

## 📊 Métricas de Sucesso

**Antes das Otimizações:**
- WeekView: 110 filtros por render
- MonthView: 126 filtros por render
- SubjectDetail: Re-renderiza TUDO ao editar uma nota
- Schedule: Recalcula todos eventos em cada mudança

**Depois das Otimizações:**
- WeekView: 0 filtros (lookup O(1))
- MonthView: 0 filtros (lookup O(1))
- SubjectDetail: Re-renderiza SÓ o item alterado
- Schedule: Recalcula só o que mudou

**Ganho Esperado:** 5-10x melhoria na fluidez geral

---

## 🛠️ Ferramentas de Análise

### React DevTools Profiler

1. Instalar: [React DevTools](https://react.dev/learn/react-developer-tools)
2. Abrir Chrome DevTools → Tab "Profiler"
3. Clicar "Record" → Interagir com app → "Stop"
4. Analisar:
   - Componentes que demoram mais tempo
   - Componentes que re-renderizam frequentemente
   - Causas das re-renderizações

### Performance API

```typescript
// Adicionar em pontos críticos
const start = performance.now();
// ... código
const end = performance.now();
console.log(`Operação demorou ${end - start}ms`);
```

### Bundle Analysis

```bash
npm install -D rollup-plugin-visualizer
```

Adicionar em `vite.config.js`:
```javascript
import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [
    visualizer({ open: true })
  ]
}
```

---

## 🎯 Próximos Passos

1. **HOJE:** Implementar otimizações críticas (Sprint 1)
2. **Esta Semana:** Testar com React DevTools Profiler
3. **Próxima Semana:** Implementar virtualização (Sprint 2)
4. **Contínuo:** Monitorizar performance em produção

---

**Documento criado em:** 2026-01-31
**Última atualização:** 2026-01-31
**Autor:** Análise automatizada + Claude Code
