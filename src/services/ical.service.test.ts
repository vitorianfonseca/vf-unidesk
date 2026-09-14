import { describe, it, expect } from 'vitest';
import { parseIcsText, extractICalUid, planSync, runInBatches } from './ical.service';

// These timezone tests are the whole point of Bug 1: the edge function runs
// in UTC, so any parsing that relies on the host's local timezone (e.g.
// `new Date("2026-09-21T08:00:00")` with no "Z") silently reinterprets a
// Lisbon 08:00 class as a UTC 08:00 class -- one hour off. Run this suite
// with `TZ=UTC pnpm test:run` (as the CI/edge function environment does) to
// make sure these actually exercise that path instead of accidentally
// passing because the dev machine happens to be in Europe/Lisbon already.
describe('parseIcsText - timezone handling (Bug 1)', () => {
  it('converts a TZID=Europe/Lisbon time in September (WEST, UTC+1) to the correct UTC instant', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:sept-class',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART;TZID=Europe/Lisbon:20260921T080000',
      'DTEND;TZID=Europe/Lisbon:20260921T093000',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    // 08:00 Lisbon time in September is 07:00 UTC (DST / WEST = UTC+1).
    expect(event.start_time).toBe('2026-09-21T07:00:00.000Z');
    expect(event.end_time).toBe('2026-09-21T08:30:00.000Z');
  });

  it('converts a TZID=Europe/Lisbon time in January (WET, UTC+0) to the correct UTC instant', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:jan-class',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART;TZID=Europe/Lisbon:20260119T080000',
      'DTEND;TZID=Europe/Lisbon:20260119T093000',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    // 08:00 Lisbon time in January is 08:00 UTC (standard time / WET = UTC+0).
    expect(event.start_time).toBe('2026-01-19T08:00:00.000Z');
    expect(event.end_time).toBe('2026-01-19T09:30:00.000Z');
  });

  it('treats a trailing Z as already UTC, with no conversion', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:utc-class',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART:20260921T080000Z',
      'DTEND:20260921T093000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(event.start_time).toBe('2026-09-21T08:00:00.000Z');
    expect(event.end_time).toBe('2026-09-21T09:30:00.000Z');
  });

  it('falls back to X-WR-TIMEZONE for a floating time with no TZID and no Z', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'X-WR-TIMEZONE:Europe/Lisbon',
      'BEGIN:VEVENT',
      'UID:floating-class',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART:20260921T080000',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(event.start_time).toBe('2026-09-21T07:00:00.000Z');
  });

  it('falls back to Europe/Lisbon for a floating time when there is no X-WR-TIMEZONE either', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:floating-no-header',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART:20260921T080000',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(event.start_time).toBe('2026-09-21T07:00:00.000Z');
  });
});

// Bug 2: iCal escapes backslash, newline, comma and semicolon (RFC 5545
// §3.3.11). Without unescaping, a SUMMARY like "Aula - \nALNET (PL1) - ..."
// keeps its literal "\n" as two characters, so Schedule.tsx's extractAbbrev
// (which splits on " - ") pulls out "\nALNET" (7 chars), blows the 6-char
// abbreviation limit, and falls back to the first 4 letters of the title:
// "AULA". Every such class then fails to link to a subject.
describe('parseIcsText - escape handling (Bug 2)', () => {
  it('unescapes a literal \\n into a real newline in SUMMARY', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:escaped-summary',
      'SUMMARY:Aula - \\nALNET (PL1) - Avaliações',
      'DTSTART:20260921T080000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(event.title).toBe('Aula - \nALNET (PL1) - Avaliações');
  });

  it('unescapes \\, \\; and \\\\ (in that precedence order) in LOCATION', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:escaped-location',
      'SUMMARY:Aula - SI (PL4) - LDA.DEI',
      'DTSTART:20260921T080000Z',
      'LOCATION:Sala A\\, Edifício 2\\; Piso 1 \\\\ Ala Norte',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(event.location).toBe('Sala A, Edifício 2; Piso 1 \\ Ala Norte');
  });

  // Mirrors Schedule.tsx's extractAbbrev exactly (kept in sync by hand) to
  // prove the fix end-to-end: once the parser unescapes the title, the
  // abbreviation extraction that consumes it produces "ALNET", not "AULA".
  function extractAbbrev(title: string): string {
    const parts = title.split(/\s*[-–]\s*/);
    if (parts.length >= 2) {
      const sub = parts[1].split(/[\s(]/)[0].trim();
      if (sub && sub.length >= 2 && sub.length <= 6) return sub.toUpperCase();
    }
    return title.slice(0, 4).toUpperCase();
  }

  it('produces the sigla ALNET, not AULA, for a title with an escaped newline', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:escaped-abbrev',
      'SUMMARY:Aula - \\nALNET (PL1) - Avaliações',
      'DTSTART:20260921T080000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const [event] = parseIcsText(ics);

    expect(extractAbbrev(event.title)).toBe('ALNET');
    expect(extractAbbrev(event.title)).not.toBe('AULA');
  });
});

// Bug 3: the Inforestudante feed carries six event kinds, but everything was
// hardcoded to event_type: 'class'. The event_type enum (see
// src/integrations/supabase/types.ts) only has exam | assignment | class |
// other, so the six kinds fold down to three used values.
describe('parseIcsText - event type inference (Bug 3)', () => {
  const typeOf = (summary: string, categories?: string) => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'UID:type-test',
      `SUMMARY:${summary}`,
      'DTSTART:20260921T080000Z',
    ];
    if (categories) lines.push(`CATEGORIES:${categories}`);
    lines.push('END:VEVENT', 'END:VCALENDAR');
    const [event] = parseIcsText(lines.join('\r\n'));
    return event.event_type;
  };

  it('maps "Aula" to class', () => {
    expect(typeOf('Aula - SI (PL4) - LDA.DEI')).toBe('class');
  });

  it('maps "Avaliação" to exam', () => {
    expect(typeOf('Avaliação - SI (PL4) - LDA.DEI')).toBe('exam');
  });

  it('maps "Avaliação Por Inscrever" to exam', () => {
    expect(typeOf('Avaliação Por Inscrever - SI (PL4) - LDA.DEI')).toBe('exam');
  });

  it('maps "Defesa de Trabalho" to exam', () => {
    expect(typeOf('Defesa de Trabalho - Projeto Final')).toBe('exam');
  });

  it('maps "Defesa (Estágio)" to exam', () => {
    expect(typeOf('Defesa (Estágio) - João Silva')).toBe('exam');
  });

  it('maps "Entrega de trabalho" to assignment', () => {
    expect(typeOf('Entrega - Trabalho Pratico 2')).toBe('assignment');
  });

  it('falls back to class when nothing matches (todays default behaviour)', () => {
    expect(typeOf('Reunião de Curso')).toBe('class');
  });

  it('also infers from CATEGORIES when SUMMARY alone does not match', () => {
    expect(typeOf('SI (PL4) - LDA.DEI', 'Avaliações')).toBe('exam');
  });
});

// Bug 4 support: diffing by external_uid instead of delete-everything-then-
// insert-everything.
describe('planSync', () => {
  function makeParsed(uid: string): ReturnType<typeof parseIcsText>[number] {
    return {
      title: `Event ${uid}`,
      start_time: '2026-09-21T07:00:00.000Z',
      end_time: '2026-09-21T08:00:00.000Z',
      location: null,
      is_recurring: false,
      recurrence_rule: null,
      external_uid: uid,
      event_type: 'class',
    };
  }

  function makeExisting(id: string, uid: string | null) {
    return { id, description: uid ? `[ical:${uid}]` : null };
  }

  it('puts feed events with no existing match into toCreate', () => {
    const plan = planSync([makeParsed('a')], []);
    expect(plan.toCreate).toHaveLength(1);
    expect(plan.toUpdate).toHaveLength(0);
    expect(plan.toDelete).toHaveLength(0);
  });

  it('matches existing rows to feed events by external_uid for toUpdate', () => {
    const existing = [makeExisting('row-1', 'a')];
    const plan = planSync([makeParsed('a')], existing);
    expect(plan.toCreate).toHaveLength(0);
    expect(plan.toUpdate).toEqual([{ existing: existing[0], parsed: makeParsed('a') }]);
    expect(plan.toDelete).toHaveLength(0);
  });

  it('puts existing rows whose uid is no longer in the feed into toDelete', () => {
    const existing = [makeExisting('row-1', 'gone')];
    const plan = planSync([], existing);
    expect(plan.toDelete).toEqual(existing);
  });

  it('treats a row with no extractable uid as stale (delete)', () => {
    const existing = [makeExisting('row-1', null)];
    const plan = planSync([makeParsed('a')], existing);
    expect(plan.toDelete).toEqual(existing);
    expect(plan.toCreate).toHaveLength(1);
  });
});

describe('extractICalUid', () => {
  it('reads back the uid embedded by makeICalDescription', () => {
    expect(extractICalUid('[ical:abc-123]')).toBe('abc-123');
  });

  it('returns null when there is no marker', () => {
    expect(extractICalUid('just a normal description')).toBeNull();
    expect(extractICalUid(null)).toBeNull();
    expect(extractICalUid(undefined)).toBeNull();
  });
});

describe('runInBatches', () => {
  it('runs every item and reports success when nothing fails', async () => {
    const seen: number[] = [];
    const result = await runInBatches([1, 2, 3, 4, 5], 2, async n => {
      seen.push(n);
    });
    expect(result).toEqual({ succeeded: 5, total: 5, error: null });
    expect(seen).toEqual([1, 2, 3, 4, 5]);
  });

  it('stops after the batch containing the first failure and does not run later batches', async () => {
    const seen: number[] = [];
    const result = await runInBatches([1, 2, 3, 4, 5, 6], 2, async n => {
      seen.push(n);
      if (n === 3) throw new Error('boom');
    });
    // Batch [1,2] succeeds, batch [3,4] fails (3 throws), batch [5,6] never runs.
    expect(result.error).toBeInstanceOf(Error);
    expect(result.succeeded).toBe(3); // 1, 2, and 4 (3 rejected)
    expect(result.total).toBe(6);
    expect(seen).toEqual([1, 2, 3, 4]);
  });
});
