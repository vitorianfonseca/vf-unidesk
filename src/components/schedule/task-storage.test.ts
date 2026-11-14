import { describe, it, expect, beforeEach } from 'vitest';
import { loadTasks, saveTasks } from './task-storage';

describe('task-storage', () => {
  beforeEach(() => localStorage.clear());

  it('devolve lista vazia quando não há nada guardado', () => {
    expect(loadTasks()).toEqual([]);
  });

  it('guarda e volta a ler as tarefas, com a data como Date', () => {
    const due = new Date(2026, 10, 16, 12, 0);
    saveTasks([{ id: '1', title: 'Rever capítulo 3', completed: true, dueDate: due }, { id: '2', title: 'Sem data', completed: false }]);
    const tasks = loadTasks();
    expect(tasks).toHaveLength(2);
    expect(tasks[0]).toEqual({ id: '1', title: 'Rever capítulo 3', completed: true, dueDate: due });
    expect(tasks[1].dueDate).toBeUndefined();
  });

  it('ignora conteúdo estragado em vez de rebentar', () => {
    localStorage.setItem('unidesk_schedule_tasks', '{isto não é json');
    expect(loadTasks()).toEqual([]);
    localStorage.setItem('unidesk_schedule_tasks', JSON.stringify({ nao: 'lista' }));
    expect(loadTasks()).toEqual([]);
  });

  it('descarta entradas sem id ou título e datas inválidas', () => {
    localStorage.setItem('unidesk_schedule_tasks', JSON.stringify([{ title: 'sem id' }, null, { id: '3', title: 'ok', dueDate: 'amanhã' }]));
    expect(loadTasks()).toEqual([{ id: '3', title: 'ok', completed: false, dueDate: undefined }]);
  });
});
