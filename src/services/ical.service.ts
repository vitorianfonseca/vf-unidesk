import type { AcademicEvent } from './academic-events.service';

const ICAL_URL_KEY = 'unidesk:ical:url';
const ICAL_LAST_SYNC_KEY = 'unidesk:ical:lastSync';
const ICAL_UID_PREFIX = '[ical:';

export interface ParsedICalEvent {
  title: string;
  start_time: string;
  end_time: string;
  location: string | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  external_uid: string;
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
  return `${ICAL_UID_PREFIX}${uid}]`;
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

function parseICalDateTime(value: string): string {
  const rawValue = value.includes(':') ? value.split(':').slice(1).join(':') : value;
  const v = rawValue.trim();

  if (v.length === 8) {
    return `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T00:00:00.000Z`;
  }

  const year = v.slice(0, 4);
  const month = v.slice(4, 6);
  const day = v.slice(6, 8);
  const hour = v.slice(9, 11);
  const min = v.slice(11, 13);
  const sec = v.slice(13, 15) || '00';
  const isUtc = v.endsWith('Z');

  return new Date(`${year}-${month}-${day}T${hour}:${min}:${sec}${isUtc ? 'Z' : ''}`).toISOString();
}

export function parseIcsText(text: string): ParsedICalEvent[] {
  const events: ParsedICalEvent[] = [];
  const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = veventRegex.exec(text)) !== null) {
    const block = match[1];

    const getProp = (name: string): string | null => {
      const regex = new RegExp(`^${name}[;:][^\r\n]*(?:\r?\n[ \t][^\r\n]*)*`, 'm');
      const m = block.match(regex);
      if (!m) return null;
      const unfolded = m[0].replace(/\r?\n[ \t]/g, '');
      const colonIdx = unfolded.indexOf(':');
      return colonIdx >= 0 ? unfolded.slice(colonIdx + 1).trim() : null;
    };

    const summary = getProp('SUMMARY');
    const dtStartRaw = getProp('DTSTART');
    const dtEndRaw = getProp('DTEND');
    const uid = getProp('UID');
    const location = getProp('LOCATION');
    const rrule = getProp('RRULE');

    if (!summary || !dtStartRaw) continue;

    try {
      const startTime = parseICalDateTime(dtStartRaw);
      const endTime = dtEndRaw ? parseICalDateTime(dtEndRaw) : startTime;
      const byDay = rrule?.match(/BYDAY=([^;]+)/);

      events.push({
        title: summary,
        start_time: startTime,
        end_time: endTime,
        location: location || null,
        is_recurring: !!rrule,
        recurrence_rule: byDay ? `BYDAY=${byDay[1]}` : null,
        external_uid: uid || `${summary}-${startTime}`,
      });
    } catch {
      continue;
    }
  }

  return events;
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
