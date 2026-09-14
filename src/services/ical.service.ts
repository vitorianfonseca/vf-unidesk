import type { AcademicEvent } from './academic-events.service';

const ICAL_URL_KEY = 'unidesk:ical:url';
const ICAL_LAST_SYNC_KEY = 'unidesk:ical:lastSync';
const ICAL_UID_PREFIX = '[ical:';
const ICAL_UID_SUFFIX = ']';

export type ICalEventType = 'class' | 'exam' | 'assignment' | 'other';

export interface ParsedICalEvent {
  title: string;
  start_time: string;
  end_time: string;
  location: string | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  external_uid: string;
  event_type: ICalEventType;
}

// ─── localStorage helpers ──────────────────────────────────────────────────

export function getStoredUrl(): string | null {
  return localStorage.getItem(ICAL_URL_KEY);
}

export function setStoredUrl(url: string): void {
  localStorage.setItem(ICAL_URL_KEY, url);
}

export function clearStoredUrl(): void {
  localStorage.removeItem(ICAL_URL_KEY);
}

export function getLastSynced(): number | null {
  const raw = localStorage.getItem(ICAL_LAST_SYNC_KEY);
  return raw ? parseInt(raw, 10) : null;
}

export function setLastSynced(ts: number = Date.now()): void {
  localStorage.setItem(ICAL_LAST_SYNC_KEY, String(ts));
}

// ─── iCal event marker ────────────────────────────────────────────────────

export function isICalEvent(event: Pick<AcademicEvent, 'description'>): boolean {
  return !!event.description?.includes(ICAL_UID_PREFIX);
}

export function makeICalDescription(uid: string): string {
  return `${ICAL_UID_PREFIX}${uid}${ICAL_UID_SUFFIX}`;
}

// Reads back the external_uid embedded by makeICalDescription(). Returns null
// for events that aren't iCal-sourced, or whose marker is malformed.
export function extractICalUid(description: string | null | undefined): string | null {
  if (!description) return null;
  const start = description.indexOf(ICAL_UID_PREFIX);
  if (start < 0) return null;
  const end = description.indexOf(ICAL_UID_SUFFIX, start);
  if (end < 0) return null;
  return description.slice(start + ICAL_UID_PREFIX.length, end);
}

// ─── Fetch via Edge Function ───────────────────────────────────────────────

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export async function syncFromUrl(ical_url: string): Promise<ParsedICalEvent[]> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/sync-ical`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'apikey': SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ ical_url }),
  });

  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error ?? `HTTP ${res.status}`);
  if (!json.events) throw new Error('No events returned');
  return json.events as ParsedICalEvent[];
}

// ─── Client-side .ics file parser (fallback) ──────────────────────────────
//
// NOTE: this parsing logic (unescapeIcalText, zonedTimeToUtcIso,
// parseICalDateTime, inferEventType, parseIcsText) is duplicated in
// supabase/functions/sync-ical/index.ts, which parses the same iCal format
// server-side for URL-based syncs. The edge function is deployed
// independently (Deno) and this file is bundled independently (Vite), so
// there's no clean single source of truth between the two runtimes without
// extra build complexity. Keep the two in sync by hand when either changes.

// Reverses RFC 5545 §3.3.11 TEXT escaping. Order matters: unescape the
// backslash itself last, otherwise "\\n" (an escaped literal backslash
// followed by a literal "n") would incorrectly turn into a newline.
function unescapeIcalText(value: string): string {
  return value
    .replace(/\\N/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

// Converts local date/time components in a given IANA time zone to a UTC
// instant, without a timezone library. Works by:
//  1. Treating the components as if they were already UTC (a guess).
//  2. Formatting that instant back into the target time zone.
//  3. The difference between the guess and what comes out is exactly the
//     zone's offset at that instant (DST-aware, since step 2 uses the real
//     calendar date), which we subtract from the guess.
function zonedTimeToUtcIso(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): string {
  const guessUtcMs = Date.UTC(year, month - 1, day, hour, minute, second);

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const parts: Record<string, string> = {};
  for (const part of formatter.formatToParts(new Date(guessUtcMs))) {
    parts[part.type] = part.value;
  }

  const shownAsUtcMs = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  const offsetMs = shownAsUtcMs - guessUtcMs;
  return new Date(guessUtcMs - offsetMs).toISOString();
}

// Parses an iCal DATE-TIME value (already stripped of its property name and
// params) into a UTC ISO string.
//
// - Trailing "Z"          -> already UTC.
// - `tzid` param present  -> convert from that IANA zone to UTC.
// - Neither (a "floating" time, RFC 5545 §3.3.5) -> no zone info at all. We
//   fall back to the calendar's X-WR-TIMEZONE header when present, otherwise
//   Europe/Lisbon. That default is a deliberate choice for this app's one
//   real feed (Inforestudante, Politecnico de Leiria) -- not a spec
//   requirement -- and should be revisited if other feeds are ever imported.
function parseICalDateTime(value: string, tzid: string | null, calendarTimeZone: string | null): string {
  const v = value.trim();

  if (v.length === 8) {
    // Date only: YYYYMMDD — treat as midnight UTC.
    return `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T00:00:00.000Z`;
  }

  const year = Number(v.slice(0, 4));
  const month = Number(v.slice(4, 6));
  const day = Number(v.slice(6, 8));
  const hour = Number(v.slice(9, 11));
  const minute = Number(v.slice(11, 13));
  const second = Number(v.slice(13, 15) || '00');

  if (v.endsWith('Z')) {
    return new Date(Date.UTC(year, month - 1, day, hour, minute, second)).toISOString();
  }

  const zone = tzid || calendarTimeZone || 'Europe/Lisbon';
  return zonedTimeToUtcIso(year, month, day, hour, minute, second, zone);
}

function extractByDay(rrule: string): string | null {
  const match = rrule.match(/BYDAY=([^;]+)/);
  return match ? `BYDAY=${match[1]}` : null;
}

// Maps the Inforestudante feed's event kinds onto our event_type enum
// (exam | assignment | class | other — see src/integrations/supabase/types.ts),
// using the SUMMARY prefix ("Aula - ...", "Avaliação - ...", "Entrega - ...")
// and the CATEGORIES property when present:
//   Aulas                                   -> class
//   Avaliações / Avaliações Por Inscrever    -> exam
//   Defesas de Trabalhos / Defesas (...)     -> exam
//   Entregas de trabalhos                    -> assignment
// Anything that doesn't match falls back to "class", which is today's
// (pre-fix) behaviour for every event.
function inferEventType(summary: string, categories: string | null): ICalEventType {
  const haystack = `${summary} ${categories ?? ''}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

  if (/\bentrega/.test(haystack)) return 'assignment';
  if (/\bavalia|\bdefesa/.test(haystack)) return 'exam';
  return 'class';
}

export function parseIcsText(text: string): ParsedICalEvent[] {
  const events: ParsedICalEvent[] = [];

  const calendarTzMatch = text.match(/^X-WR-TIMEZONE:(.+)$/m);
  const calendarTimeZone = calendarTzMatch ? calendarTzMatch[1].trim() : null;

  const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = veventRegex.exec(text)) !== null) {
    const block = match[1];

    // Get a property's params (the bit between the name and the first ":")
    // and its value, handling multi-line folding.
    const getPropRaw = (name: string): { params: string; value: string } | null => {
      const regex = new RegExp(`^${name}[;:][^\r\n]*(?:\r?\n[ \t][^\r\n]*)*`, 'm');
      const m = block.match(regex);
      if (!m) return null;
      const unfolded = m[0].replace(/\r?\n[ \t]/g, '');
      const colonIdx = unfolded.indexOf(':');
      if (colonIdx < 0) return null;
      return {
        params: unfolded.slice(name.length, colonIdx),
        value: unfolded.slice(colonIdx + 1).trim(),
      };
    };

    const getProp = (name: string): string | null => getPropRaw(name)?.value ?? null;

    const getTzid = (name: string): string | null => {
      const params = getPropRaw(name)?.params ?? '';
      const m = params.match(/TZID=([^;:]+)/);
      return m ? m[1] : null;
    };

    const summaryRaw = getProp('SUMMARY');
    const dtStartRaw = getProp('DTSTART');
    const dtEndRaw = getProp('DTEND');
    const uid = getProp('UID');
    const locationRaw = getProp('LOCATION');
    const rrule = getProp('RRULE');
    const categoriesRaw = getProp('CATEGORIES');

    if (!summaryRaw || !dtStartRaw) continue;

    const summary = unescapeIcalText(summaryRaw);
    const location = locationRaw ? unescapeIcalText(locationRaw) : null;
    const categories = categoriesRaw ? unescapeIcalText(categoriesRaw) : null;

    let startTime: string;
    let endTime: string;

    try {
      startTime = parseICalDateTime(dtStartRaw, getTzid('DTSTART'), calendarTimeZone);
      endTime = dtEndRaw ? parseICalDateTime(dtEndRaw, getTzid('DTEND'), calendarTimeZone) : startTime;
    } catch {
      continue;
    }

    events.push({
      title: summary,
      start_time: startTime,
      end_time: endTime,
      location,
      is_recurring: !!rrule,
      recurrence_rule: rrule ? extractByDay(rrule) : null,
      external_uid: uid || `${summary}-${startTime}`,
      event_type: inferEventType(summary, categories),
    });
  }

  return events;
}

// ─── Sync planning (create / update / delete by external_uid) ─────────────
//
// Replaces the old "delete everything, then insert everything" approach: we
// diff the freshly-parsed feed against what's already stored (matched by the
// external_uid embedded in the description via makeICalDescription), so a
// sync that fails partway through doesn't wipe out the whole schedule.

export interface SyncPlan<TExisting extends { description: string | null }> {
  toCreate: ParsedICalEvent[];
  toUpdate: Array<{ existing: TExisting; parsed: ParsedICalEvent }>;
  toDelete: TExisting[];
}

export function planSync<TExisting extends { description: string | null }>(
  parsed: ParsedICalEvent[],
  existing: TExisting[]
): SyncPlan<TExisting> {
  const existingByUid = new Map<string, TExisting>();
  for (const e of existing) {
    const uid = extractICalUid(e.description);
    if (uid) existingByUid.set(uid, e);
  }

  const toCreate: ParsedICalEvent[] = [];
  const toUpdate: Array<{ existing: TExisting; parsed: ParsedICalEvent }> = [];
  const seenUids = new Set<string>();

  for (const ev of parsed) {
    seenUids.add(ev.external_uid);
    const match = existingByUid.get(ev.external_uid);
    if (match) {
      toUpdate.push({ existing: match, parsed: ev });
    } else {
      toCreate.push(ev);
    }
  }

  const toDelete = existing.filter(e => {
    const uid = extractICalUid(e.description);
    return !uid || !seenUids.has(uid);
  });

  return { toCreate, toUpdate, toDelete };
}

// ─── Batched execution that stops before doing further damage ─────────────
//
// Runs `worker` over `items` in chunks of `batchSize`. If any item in a
// batch fails, we stop immediately (no further batches run) and report how
// much succeeded so far, rather than plowing ahead — this is what lets the
// caller decide not to run the (destructive) delete step after a failed
// create/update step.

export interface BatchRunResult {
  succeeded: number;
  total: number;
  error: unknown | null;
}

export async function runInBatches<T>(
  items: T[],
  batchSize: number,
  worker: (item: T) => Promise<unknown>
): Promise<BatchRunResult> {
  let succeeded = 0;

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(worker));

    const firstFailure = results.find(
      (r): r is PromiseRejectedResult => r.status === 'rejected'
    );
    succeeded += results.filter(r => r.status === 'fulfilled').length;

    if (firstFailure) {
      return { succeeded, total: items.length, error: firstFailure.reason };
    }
  }

  return { succeeded, total: items.length, error: null };
}

// ─── Export to .ics ───────────────────────────────────────────────────────

function formatIcsDateTime(isoString: string): string {
  return isoString.replace(/[-:]/g, '').replace('.000', '').replace('Z', 'Z');
}

export function exportToIcs(events: AcademicEvent[]): void {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Unidesk//Unidesk Calendar//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const event of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:unidesk-${event.id}`);
    lines.push(`SUMMARY:${event.title}`);
    lines.push(`DTSTART:${formatIcsDateTime(event.start_time)}`);
    lines.push(`DTEND:${formatIcsDateTime(event.end_time)}`);
    if (event.location) lines.push(`LOCATION:${event.location}`);
    if (event.description) lines.push(`DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`);
    if (event.recurrence_rule) lines.push(`RRULE:${event.recurrence_rule}`);
    lines.push(`DTSTAMP:${formatIcsDateTime(new Date().toISOString())}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');

  const icsContent = lines.join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'unidesk-horario.ics';
  a.click();
  URL.revokeObjectURL(url);
}
