import { describe, it, expect } from 'vitest';
import {
  isEventToday,
  getTodaysClassEvents,
  calculateAllowedAbsences,
  getAttendanceLevel,
  type RecurrableEvent,
} from './attendance-utils';
import type { AttendanceStats } from '@/services/attendance.service';

// Wednesday, 2026-09-16
const TODAY = new Date(2026, 8, 16, 10, 0, 0);

function makeEvent(overrides: Partial<RecurrableEvent> = {}): RecurrableEvent {
  return {
    event_type: 'class',
    start_time: '2026-09-16T09:00:00.000Z',
    is_recurring: false,
    recurrence_rule: null,
    ...overrides,
  };
}

describe('isEventToday', () => {
  it('matches a recurring event whose BYDAY rule is today\'s weekday', () => {
    const event = makeEvent({ is_recurring: true, recurrence_rule: 'BYDAY=WE', start_time: '2026-01-07T09:00:00.000Z' });
    expect(isEventToday(event, TODAY)).toBe(true);
  });

  it('does not match a recurring event whose BYDAY rule is a different weekday', () => {
    const event = makeEvent({ is_recurring: true, recurrence_rule: 'BYDAY=MO', start_time: '2026-01-05T09:00:00.000Z' });
    expect(isEventToday(event, TODAY)).toBe(false);
  });

  it('matches a one-time event whose start_time is today', () => {
    const event = makeEvent({ is_recurring: false, start_time: '2026-09-16T14:30:00.000Z' });
    expect(isEventToday(event, TODAY)).toBe(true);
  });

  it('does not match a one-time event on a different day', () => {
    const event = makeEvent({ is_recurring: false, start_time: '2026-09-17T09:00:00.000Z' });
    expect(isEventToday(event, TODAY)).toBe(false);
  });

  it('does not match a recurring event with no recurrence_rule', () => {
    const event = makeEvent({ is_recurring: true, recurrence_rule: null });
    expect(isEventToday(event, TODAY)).toBe(false);
  });
});

describe('getTodaysClassEvents', () => {
  it('keeps only class events happening today, ignoring other event types and other days', () => {
    const events = [
      makeEvent({ event_type: 'class', is_recurring: true, recurrence_rule: 'BYDAY=WE' }), // today, class
      makeEvent({ event_type: 'class', is_recurring: true, recurrence_rule: 'BYDAY=TH' }), // not today
      makeEvent({ event_type: 'class', is_recurring: false, start_time: '2026-09-16T18:00:00.000Z' }), // today, class
      makeEvent({ event_type: 'exam', is_recurring: false, start_time: '2026-09-16T09:00:00.000Z' }), // today, but not a class
    ];

    const result = getTodaysClassEvents(events, TODAY);

    expect(result).toHaveLength(2);
    expect(result.every(e => e.event_type === 'class')).toBe(true);
  });

  it('returns an empty array when nothing matches today', () => {
    const events = [makeEvent({ start_time: '2026-09-17T09:00:00.000Z' })];
    expect(getTodaysClassEvents(events, TODAY)).toEqual([]);
  });
});

function makeStats(overrides: Partial<AttendanceStats> = {}): AttendanceStats {
  return {
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    attendanceRate: 100,
    ...overrides,
  };
}

describe('calculateAllowedAbsences', () => {
  it('allows more misses when comfortably above the minimum', () => {
    // 18 present out of 20 valid (excused 0) = 90%, min 75%
    const stats = makeStats({ total: 20, present: 18, absent: 2, late: 0, excused: 0 });
    // floor(18*100/75 - 20) = floor(24 - 20) = 4
    expect(calculateAllowedAbsences(stats, 75)).toBe(4);
  });

  it('counts late as attending', () => {
    const stats = makeStats({ total: 10, present: 7, late: 1, absent: 2, excused: 0 });
    // goodCount = 8, floor(8*100/75 - 10) = floor(10.66 - 10) = 0
    expect(calculateAllowedAbsences(stats, 75)).toBe(0);
  });

  it('excludes excused absences from the denominator', () => {
    const stats = makeStats({ total: 10, present: 8, absent: 0, late: 0, excused: 2 });
    // validTotal = 8, goodCount = 8, floor(8*100/75 - 8) = floor(10.66-8)=2
    expect(calculateAllowedAbsences(stats, 75)).toBe(2);
  });

  it('clamps to zero when already below the minimum', () => {
    const stats = makeStats({ total: 10, present: 2, absent: 8, late: 0, excused: 0 });
    expect(calculateAllowedAbsences(stats, 75)).toBe(0);
  });

  it('returns 0 for a subject with no recorded classes yet', () => {
    const stats = makeStats();
    expect(calculateAllowedAbsences(stats, 75)).toBe(0);
  });
});

describe('getAttendanceLevel', () => {
  it('is ok at or above the minimum', () => {
    expect(getAttendanceLevel(75, 75)).toBe('ok');
    expect(getAttendanceLevel(90, 75)).toBe('ok');
  });

  it('is warning within 10 points below the minimum', () => {
    expect(getAttendanceLevel(70, 75)).toBe('warning');
    expect(getAttendanceLevel(65, 75)).toBe('warning');
  });

  it('is danger more than 10 points below the minimum', () => {
    expect(getAttendanceLevel(64, 75)).toBe('danger');
    expect(getAttendanceLevel(0, 75)).toBe('danger');
  });
});
