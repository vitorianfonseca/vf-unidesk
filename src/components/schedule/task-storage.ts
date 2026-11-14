import type { Task } from './types';

// As tarefas do horário não têm tabela na base de dados: vivem neste dispositivo.
// Antes viviam só em memória e desapareciam ao recarregar a página.
const STORAGE_KEY = 'unidesk_schedule_tasks';

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is { id: string; title: string; completed?: boolean; dueDate?: string } =>
        !!item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string' && typeof (item as { title?: unknown }).title === 'string')
      .map((item) => {
        const due = item.dueDate ? new Date(item.dueDate) : undefined;
        return {
          id: item.id,
          title: item.title,
          completed: item.completed === true,
          dueDate: due && !Number.isNaN(due.getTime()) ? due : undefined,
        };
      });
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks.map((task) => ({ ...task, dueDate: task.dueDate ? task.dueDate.toISOString() : undefined }))),
    );
  } catch {
    // Sem localStorage (janela privada, quota cheia) as tarefas valem só para esta sessão.
  }
}
