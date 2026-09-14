import { parseISO, isSameDay } from 'date-fns';
import type { AttendanceStats } from '@/services/attendance.service';

// Same weekday-code table used to build recurrence_rule in src/pages/Schedule.tsx
// (`BYDAY=${['SU','MO','TU','WE','TH','FR','SA'][dayIndex]}`).
const BYDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

export interface RecurrableEvent {
  event_type: string | null;
  start_time: string;
  is_recurring: boolean | null;
  recurrence_rule: string | null;
}

/**
 * Whether an academic event falls on `today`.
 *
 * - Non-recurring events: the event's start_time date must be today.
 * - Recurring events: the weekday encoded in recurrence_rule (BYDAY=XX) must
 *   match today's weekday. This mirrors how src/pages/Schedule.tsx creates
 *   recurring events — recurrence_rule is always derived from the same
 *   weekday as the anchor start_time — so we read the rule directly instead
 *   of re-deriving the weekday from start_time.
 */
export function isEventToday(event: RecurrableEvent, today: Date = new Date()): boolean {
  if (event.is_recurring) {
    if (!event.recurrence_rule) return false;
    const match = event.recurrence_rule.match(/BYDAY=([A-Z]{2})/);
    if (!match) return false;
    return BYDAY_CODES[today.getDay()] === match[1];
  }

  if (!event.start_time) return false;
  const startDate = parseISO(event.start_time);
  if (Number.isNaN(startDate.getTime())) return false;
  return isSameDay(startDate, today);
}

/** Filters academic events down to today's `class` events. */
export function getTodaysClassEvents<T extends RecurrableEvent>(events: T[], today: Date = new Date()): T[] {
  return events.filter(event => event.event_type === 'class' && isEventToday(event, today));
}

/**
 * How many more classes a student can miss for a subject while keeping the
 * attendance rate at or above the subject's minimum, computed from real
 * recorded attendance (not a guessed total for the semester).
 *
 * Excused absences never count against the student (they're already
 * excluded from the denominator by calculateStats). A further absence adds
 * to the total but not to the "good" count (present + late), so we solve
 * for the largest N such that:
 *
 *   (present + late) / (total - excused + N) * 100 >= minAttendancePct
 */
export function calculateAllowedAbsences(stats: AttendanceStats, minAttendancePct: number): number {
  if (minAttendancePct <= 0) return Number.POSITIVE_INFINITY;

  const validTotal = stats.total - stats.excused;
  const goodCount = stats.present + stats.late;
  const allowed = Math.floor((goodCount * 100) / minAttendancePct - validTotal);

  return Math.max(allowed, 0);
}

export type AttendanceLevel = 'ok' | 'warning' | 'danger';

/** Semaphore level comparing a real attendance rate to a subject's minimum. */
export function getAttendanceLevel(attendanceRate: number, minAttendancePct: number): AttendanceLevel {
  if (attendanceRate >= minAttendancePct) return 'ok';
  if (attendanceRate >= minAttendancePct - 10) return 'warning';
  return 'danger';
}
