import { describe, it, expect } from 'vitest';
import {
  classesOn,
  nextClass,
  upcomingDeadlines,
  nextExam,
  subjectsAtRisk,
  overallAverage,
  daysUntil,
} from './today';

// Sábado, 14 de novembro de 2026, 10:00 (hora local)
const NOW = new Date(2026, 10, 14, 10, 0, 0);
const iso = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min).toISOString();

const cls = (over: Record<string, unknown> = {}) => ({
  id: 'c1',
  title: 'Programação Avançada',
  subject_id: 's1',
  event_type: 'class' as const,
  start_time: iso(2026, 11, 14, 11),
  end_time: iso(2026, 11, 14, 13),
  location: 'D.1.03',
  is_recurring: false,
  recurrence_rule: null,
  ...over,
});

describe('classesOn', () => {
  it('devolve lista vazia sem eventos', () => {
    expect(classesOn([], NOW)).toEqual([]);
  });

  it('inclui uma aula recorrente no dia da semana certo, com a data de hoje', () => {
    // Âncora num sábado anterior (7 nov), regra ao sábado
    const [occ] = classesOn([cls({ is_recurring: true, recurrence_rule: 'BYDAY=SA', start_time: iso(2026, 11, 7, 9), end_time: iso(2026, 11, 7, 11) })], NOW);
    expect(occ.start).toEqual(new Date(2026, 10, 14, 9, 0));
    expect(occ.end).toEqual(new Date(2026, 10, 14, 11, 0));
  });

  it('não inclui uma aula recorrente de outro dia da semana', () => {
    expect(classesOn([cls({ is_recurring: true, recurrence_rule: 'BYDAY=MO' })], NOW)).toEqual([]);
  });

  it('ignora eventos que não são aulas e datas inválidas', () => {
    expect(classesOn([cls({ event_type: 'meeting' }), cls({ start_time: 'ontem' })], NOW)).toEqual([]);
  });

  it('ordena por hora de início', () => {
    const list = classesOn([cls({ id: 'tarde', start_time: iso(2026, 11, 14, 15), end_time: iso(2026, 11, 14, 17) }), cls({ id: 'manha' })], NOW);
    expect(list.map((o) => o.event.id)).toEqual(['manha', 'tarde']);
  });
});

describe('nextClass', () => {
  it('devolve null sem aulas', () => {
    expect(nextClass([], NOW)).toBeNull();
  });

  it('escolhe a aula de hoje que ainda não começou', () => {
    expect(nextClass([cls()], NOW)?.event.id).toBe('c1');
  });

  it('marca como a decorrer uma aula que já começou e ainda não acabou', () => {
    const result = nextClass([cls({ start_time: iso(2026, 11, 14, 9), end_time: iso(2026, 11, 14, 11) })], NOW);
    expect(result?.ongoing).toBe(true);
  });

  it('salta uma aula de hoje que já acabou e vai à próxima ocorrência semanal', () => {
    const result = nextClass([cls({ is_recurring: true, recurrence_rule: 'BYDAY=SA', start_time: iso(2026, 11, 7, 8), end_time: iso(2026, 11, 7, 9) })], NOW);
    expect(result?.start).toEqual(new Date(2026, 10, 21, 8, 0));
  });

  it('encontra a aula de segunda quando hoje é sábado', () => {
    const result = nextClass([cls({ is_recurring: true, recurrence_rule: 'BYDAY=MO', start_time: iso(2026, 11, 9, 9), end_time: iso(2026, 11, 9, 11) })], NOW);
    expect(result?.start).toEqual(new Date(2026, 10, 16, 9, 0));
  });

  it('nunca devolve uma aula não recorrente que já passou', () => {
    expect(nextClass([cls({ start_time: iso(2026, 11, 10, 9), end_time: iso(2026, 11, 10, 11) })], NOW)).toBeNull();
  });
});

describe('upcomingDeadlines', () => {
  const task = (over: Record<string, unknown> = {}) => ({ id: 't', title: 'Relatório', subject_id: 's1', due_date: iso(2026, 11, 15, 23, 59), status: 'pending', ...over });

  it('devolve lista vazia sem trabalhos', () => {
    expect(upcomingDeadlines([], NOW)).toEqual([]);
  });

  it('inclui o que vence nos próximos 7 dias e o que está em atraso, por ordem de data', () => {
    const list = upcomingDeadlines(
      [
        task({ id: 'amanha' }),
        task({ id: 'atrasado', due_date: iso(2026, 11, 12, 23, 59) }),
        task({ id: 'longe', due_date: iso(2026, 11, 30, 23, 59) }),
      ],
      NOW,
    );
    expect(list.map((d) => d.item.id)).toEqual(['atrasado', 'amanha']);
    expect(list[0].overdue).toBe(true);
    expect(list[1].days).toBe(1);
  });

  it('ignora trabalhos concluídos, sem data ou com data inválida', () => {
    const list = upcomingDeadlines(
      [task({ status: 'completed' }), task({ due_date: null }), task({ due_date: 'não é data' })],
      NOW,
    );
    expect(list).toEqual([]);
  });

  it('um trabalho para hoje gravado à meia-noite não aparece como atrasado', () => {
    const [d] = upcomingDeadlines([task({ due_date: new Date(2026, 10, 14, 0, 0).toISOString() })], NOW);
    expect(d.days).toBe(0);
    expect(d.overdue).toBe(false);
  });

  it('um trabalho para hoje mais tarde conta como 0 dias e não como atrasado', () => {
    const [d] = upcomingDeadlines([task({ due_date: iso(2026, 11, 14, 23, 59) })], NOW);
    expect(d.days).toBe(0);
    expect(d.overdue).toBe(false);
  });
});

describe('nextExam', () => {
  const exam = (over: Record<string, unknown> = {}) => ({ id: 'e', title: 'Teste 1', subject_id: 's1', date: iso(2026, 11, 20, 10), is_completed: false, room: null, ...over });

  it('devolve null sem exames', () => {
    expect(nextExam([], NOW)).toBeNull();
  });

  it('nunca devolve um exame passado nem um concluído', () => {
    expect(nextExam([exam({ date: iso(2026, 11, 2, 9) }), exam({ is_completed: true })], NOW)).toBeNull();
  });

  it('escolhe o mais próximo e diz quantos dias faltam', () => {
    const result = nextExam([exam({ id: 'longe', date: iso(2026, 12, 7, 14) }), exam({ id: 'perto' })], NOW);
    expect(result?.item.id).toBe('perto');
    expect(result?.days).toBe(6);
  });

  it('ignora datas inválidas', () => {
    expect(nextExam([exam({ date: '' })], NOW)).toBeNull();
  });
});

describe('subjectsAtRisk', () => {
  const subject = (id: string, min = 75) => ({ id, name: id, min_attendance_pct: min });
  const records = (subjectId: string, plan: string) =>
    [...plan].map((c, i) => ({ subject_id: subjectId, status: ({ P: 'present', A: 'absent', L: 'late', E: 'excused' } as const)[c as 'P'], date: `2026-10-${String(i + 1).padStart(2, '0')}` }));

  it('devolve lista vazia sem cadeiras ou sem registos', () => {
    expect(subjectsAtRisk([], [])).toEqual([]);
    expect(subjectsAtRisk([subject('a')], [])).toEqual([]);
  });

  it('assinala quem está abaixo do mínimo', () => {
    const [risk] = subjectsAtRisk([subject('sgi')], records('sgi', 'PAPAPPAPAP'));
    expect(risk.rate).toBe(60);
    expect(risk.level).toBe('danger');
    expect(risk.canMiss).toBe(0);
  });

  it('assinala quem está no limite, sem faltas de margem', () => {
    const [risk] = subjectsAtRisk([subject('ia')], records('ia', 'PPAPPPAPPPPA'));
    expect(risk.rate).toBe(75);
    expect(risk.level).toBe('limit');
    expect(risk.canMiss).toBe(0);
  });

  it('não assinala quem tem margem', () => {
    expect(subjectsAtRisk([subject('pa')], records('pa', 'PPPPPPPPPPPP'))).toEqual([]);
  });

  it('faltas justificadas não contam contra o aluno', () => {
    expect(subjectsAtRisk([subject('es')], records('es', 'PPPPEEEE'))).toEqual([]);
  });

  it('ordena do pior para o melhor', () => {
    const list = subjectsAtRisk(
      [subject('ia'), subject('sgi')],
      [...records('ia', 'PPAPPPAPPPPA'), ...records('sgi', 'PAPAPPAPAP')],
    );
    expect(list.map((r) => r.subject.id)).toEqual(['sgi', 'ia']);
  });

  it('uma cadeira sem mínimo exigido nunca está em risco', () => {
    expect(subjectsAtRisk([subject('livre', 0)], records('livre', 'AAAA'))).toEqual([]);
  });
});

describe('overallAverage', () => {
  const subject = (id: string, credits: number | null = 6) => ({ id, credits });
  const grade = (subjectId: string | null, value: number, weight: number | null = null, max: number | null = 20) => ({ subject_id: subjectId, grade: value, max_grade: max, weight });

  it('é null sem classificações, nunca NaN', () => {
    expect(overallAverage([], [])).toBeNull();
    expect(overallAverage([subject('a')], [])).toBeNull();
  });

  it('pondera as avaliações dentro da cadeira pelo peso', () => {
    expect(overallAverage([subject('pa')], [grade('pa', 10, 25), grade('pa', 18, 75)])).toBeCloseTo(16, 5);
  });

  it('pondera as cadeiras pelos créditos', () => {
    const avg = overallAverage([subject('a', 6), subject('b', 3)], [grade('a', 12), grade('b', 18)]);
    expect(avg).toBeCloseTo(14, 5);
  });

  it('converte escalas diferentes para 0–20', () => {
    expect(overallAverage([subject('a')], [grade('a', 80, null, 100)])).toBeCloseTo(16, 5);
  });

  it('trata créditos em falta como peso igual e ignora notas sem cadeira', () => {
    const avg = overallAverage([subject('a', null), subject('b', null)], [grade('a', 10), grade('b', 20), grade(null, 0)]);
    expect(avg).toBeCloseTo(15, 5);
  });

  it('não rebenta com escala máxima a zero', () => {
    expect(overallAverage([subject('a')], [grade('a', 15, null, 0)])).toBeCloseTo(15, 5);
  });
});

describe('daysUntil', () => {
  it('conta dias de calendário, não blocos de 24 horas', () => {
    expect(daysUntil(new Date(2026, 10, 15, 0, 30), NOW)).toBe(1);
    expect(daysUntil(new Date(2026, 10, 14, 23, 59), NOW)).toBe(0);
    expect(daysUntil(new Date(2026, 10, 13, 23, 59), NOW)).toBe(-1);
  });
});
