// A lógica do ecrã "Hoje": o que vem a seguir e o que precisa de atenção.
// Funções puras, sem rede nem relógio próprio — recebem `now` para serem testáveis.

import { differenceInCalendarDays, isSameDay, parseISO } from 'date-fns';
import { calculateAllowedAbsences } from './attendance-utils';

const BYDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

function validDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Dias de calendário entre `now` e `date` (amanhã à 00:30 é 1, não 0). */
export function daysUntil(date: Date, now: Date): number {
  return differenceInCalendarDays(date, now);
}

// ── Aulas ──────────────────────────────────────────────────────────────────

export interface ClassLikeEvent {
  id: string;
  event_type: string | null;
  start_time: string;
  end_time: string;
  is_recurring: boolean | null;
  recurrence_rule: string | null;
}

export interface ClassOccurrence<T> {
  event: T;
  start: Date;
  end: Date;
}

function weekdayOf(rule: string | null): number | null {
  const match = rule?.match(/BYDAY=([A-Z]{2})/);
  if (!match) return null;
  const index = BYDAY_CODES.indexOf(match[1] as (typeof BYDAY_CODES)[number]);
  return index >= 0 ? index : null;
}

/** A ocorrência de um evento num dado dia, ou null se não calha nesse dia. */
function occurrenceOn<T extends ClassLikeEvent>(event: T, day: Date): ClassOccurrence<T> | null {
  const start = validDate(event.start_time);
  const end = validDate(event.end_time);
  if (!start || !end) return null;

  if (!event.is_recurring) {
    return isSameDay(start, day) ? { event, start, end } : null;
  }

  if (weekdayOf(event.recurrence_rule) !== day.getDay()) return null;
  const occStart = new Date(day);
  occStart.setHours(start.getHours(), start.getMinutes(), 0, 0);
  const duration = Math.max(end.getTime() - start.getTime(), 0);
  return { event, start: occStart, end: new Date(occStart.getTime() + duration) };
}

/** As aulas de um dia, por ordem de início. */
export function classesOn<T extends ClassLikeEvent>(events: T[], day: Date): ClassOccurrence<T>[] {
  return events
    .filter((event) => event.event_type === 'class')
    .map((event) => occurrenceOn(event, day))
    .filter((occ): occ is ClassOccurrence<T> => occ !== null)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** A aula a decorrer ou, não havendo, a próxima. Procura até à mesma hora da semana seguinte. */
export function nextClass<T extends ClassLikeEvent>(
  events: T[],
  now: Date,
): (ClassOccurrence<T> & { ongoing: boolean }) | null {
  const candidates: ClassOccurrence<T>[] = [];

  for (let offset = 0; offset <= 7; offset += 1) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    candidates.push(...classesOn(events.filter((e) => e.is_recurring), day));
  }
  for (const event of events) {
    if (event.is_recurring || event.event_type !== 'class') continue;
    const start = validDate(event.start_time);
    const end = validDate(event.end_time);
    if (start && end) candidates.push({ event, start, end });
  }

  const upcoming = candidates
    .filter((occ) => occ.end.getTime() > now.getTime())
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const first = upcoming[0];
  return first ? { ...first, ongoing: first.start.getTime() <= now.getTime() } : null;
}

// ── Entregas ───────────────────────────────────────────────────────────────

export interface Deadline<T> {
  item: T;
  date: Date;
  /** Dias de calendário até à data. Negativo quando está em atraso. */
  days: number;
  overdue: boolean;
}

/** Trabalhos por concluir que vencem nos próximos `windowDays` dias ou já estão em atraso. */
export function upcomingDeadlines<T extends { due_date: string | null; status?: string | null }>(
  items: T[],
  now: Date,
  windowDays = 7,
): Deadline<T>[] {
  return items
    .filter((item) => item.status !== 'completed')
    .map((item) => ({ item, date: validDate(item.due_date) }))
    .filter((entry): entry is { item: T; date: Date } => entry.date !== null)
    .map(({ item, date }) => ({
      item,
      date,
      days: daysUntil(date, now),
      // Por dia de calendário: as datas de entrega gravam-se à meia-noite UTC, e comparar
      // instantes dava como atrasado, o dia todo, um trabalho que é para hoje.
      overdue: daysUntil(date, now) < 0,
    }))
    .filter((d) => d.days <= windowDays)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

// ── Exames ─────────────────────────────────────────────────────────────────

/** O próximo exame por fazer. Nunca um que já passou. */
/** Exames por fazer, de agora em diante, do mais próximo para o mais distante. */
export function upcomingExams<T extends { date: string; is_completed?: boolean | null }>(
  exams: T[],
  now: Date,
): { item: T; date: Date; days: number }[] {
  return exams
    .filter((exam) => !exam.is_completed)
    .map((item) => ({ item, date: validDate(item.date) }))
    .filter((entry): entry is { item: T; date: Date } => entry.date !== null && entry.date.getTime() >= now.getTime())
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((entry) => ({ ...entry, days: daysUntil(entry.date, now) }));
}

export function nextExam<T extends { date: string; is_completed?: boolean | null }>(
  exams: T[],
  now: Date,
): { item: T; date: Date; days: number } | null {
  return upcomingExams(exams, now)[0] ?? null;
}

// ── Presenças ──────────────────────────────────────────────────────────────

export interface AttendanceRisk<S> {
  subject: S;
  /** Taxa de presença, 0–100, arredondada. */
  rate: number;
  /** Faltas que ainda pode dar sem descer do mínimo. */
  canMiss: number;
  /** `danger`: já abaixo do mínimo. `limit`: no mínimo, sem margem. */
  level: 'danger' | 'limit';
}

/** Percentagem de aulas a que se foi (as justificadas não contam). `null` sem registos. */
export function attendanceRate(records: { status: string }[]): number | null {
  const counted = records.filter((r) => r.status !== 'excused').length;
  if (counted === 0) return null;
  const went = records.filter((r) => r.status === 'present' || r.status === 'late').length;
  return Math.round((went / counted) * 100);
}

/** Cadeiras abaixo do mínimo de presenças ou sem nenhuma falta de margem, da pior para a melhor. */
export function subjectsAtRisk<S extends { id: string; min_attendance_pct?: number | null }>(
  subjects: S[],
  records: { subject_id: string; status: string }[],
): AttendanceRisk<S>[] {
  const risks: AttendanceRisk<S>[] = [];

  for (const subject of subjects) {
    const minimum = subject.min_attendance_pct ?? 0;
    if (minimum <= 0) continue;

    const own = records.filter((r) => r.subject_id === subject.id);
    const count = (status: string) => own.filter((r) => r.status === status).length;
    const stats = {
      total: own.length,
      present: count('present'),
      absent: count('absent'),
      late: count('late'),
      excused: count('excused'),
      attendanceRate: 0,
    };
    const counted = stats.total - stats.excused;
    if (counted <= 0) continue;

    const rate = Math.round(((stats.present + stats.late) / counted) * 100);
    const canMiss = calculateAllowedAbsences(stats, minimum);

    if (rate < minimum) risks.push({ subject, rate, canMiss: 0, level: 'danger' });
    else if (canMiss === 0) risks.push({ subject, rate, canMiss, level: 'limit' });
  }

  return risks.sort((a, b) => a.rate - b.rate);
}

// ── Média ──────────────────────────────────────────────────────────────────

interface GradeLike {
  subject_id: string | null;
  grade: number;
  max_grade: number | null;
  weight: number | null;
}

/** Média de uma cadeira, 0–20, ponderada pelo peso de cada avaliação. */
export function subjectAverage(grades: GradeLike[]): number | null {
  let weighted = 0;
  let totalWeight = 0;
  for (const g of grades) {
    if (!Number.isFinite(g.grade)) continue;
    const scale = g.max_grade && g.max_grade > 0 ? g.max_grade : 20;
    const weight = g.weight && g.weight > 0 ? g.weight : 1;
    weighted += (g.grade / scale) * 20 * weight;
    totalWeight += weight;
  }
  return totalWeight > 0 ? weighted / totalWeight : null;
}

/** Média geral, 0–20: média de cada cadeira ponderada pelos seus créditos. `null` sem notas. */
export function overallAverage(
  subjects: { id: string; credits?: number | null }[],
  grades: GradeLike[],
): number | null {
  let weighted = 0;
  let totalCredits = 0;
  for (const subject of subjects) {
    const average = subjectAverage(grades.filter((g) => g.subject_id === subject.id));
    if (average === null) continue;
    const credits = subject.credits && subject.credits > 0 ? subject.credits : 1;
    weighted += average * credits;
    totalCredits += credits;
  }
  return totalCredits > 0 ? weighted / totalCredits : null;
}
