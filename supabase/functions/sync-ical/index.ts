import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

export type ICalEventType = "class" | "exam" | "assignment" | "other";

interface ParsedEvent {
  title: string;
  start_time: string;
  end_time: string;
  location: string | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  external_uid: string;
  event_type: ICalEventType;
}

// NOTE: this file's parsing logic (unescapeIcalText, zonedTimeToUtcIso,
// parseICalDateTime, inferEventType, parseIcal) is duplicated in
// src/services/ical.service.ts, which parses the same iCal format
// client-side for uploaded .ics files. This function is deployed
// independently (Deno) and the client is bundled independently (Vite), so
// there's no clean single source of truth between the two runtimes without
// extra build complexity. Keep the two in sync by hand when either changes.

// Reverses RFC 5545 §3.3.11 TEXT escaping. Order matters: unescape the
// backslash itself last, otherwise "\\n" (an escaped literal backslash
// followed by a literal "n") would incorrectly turn into a newline.
function unescapeIcalText(value: string): string {
  return value
    .replace(/\\N/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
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

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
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
  const second = Number(v.slice(13, 15) || "00");

  if (v.endsWith("Z")) {
    return new Date(Date.UTC(year, month - 1, day, hour, minute, second)).toISOString();
  }

  const zone = tzid || calendarTimeZone || "Europe/Lisbon";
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
  const haystack = `${summary} ${categories ?? ""}`
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

  if (/\bentrega/.test(haystack)) return "assignment";
  if (/\bavalia|\bdefesa/.test(haystack)) return "exam";
  return "class";
}

function parseIcal(text: string): ParsedEvent[] {
  const events: ParsedEvent[] = [];

  const calendarTzMatch = text.match(/^X-WR-TIMEZONE:(.+)$/m);
  const calendarTimeZone = calendarTzMatch ? calendarTzMatch[1].trim() : null;

  // Split into VEVENT blocks
  const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = veventRegex.exec(text)) !== null) {
    const block = match[1];

    // Get a property's params (the bit between the name and the first ":")
    // and its value, handling multi-line folding and PARAM;VALUE style.
    const getPropRaw = (name: string): { params: string; value: string } | null => {
      const regex = new RegExp(`^${name}[;:][^\r\n]*(?:\r?\n[ \t][^\r\n]*)*`, "m");
      const m = block.match(regex);
      if (!m) return null;
      // Unfold multi-line values
      const unfolded = m[0].replace(/\r?\n[ \t]/g, "");
      const colonIdx = unfolded.indexOf(":");
      if (colonIdx < 0) return null;
      return {
        params: unfolded.slice(name.length, colonIdx),
        value: unfolded.slice(colonIdx + 1).trim(),
      };
    };

    const getProp = (name: string): string | null => getPropRaw(name)?.value ?? null;

    const getTzid = (name: string): string | null => {
      const params = getPropRaw(name)?.params ?? "";
      const m = params.match(/TZID=([^;:]+)/);
      return m ? m[1] : null;
    };

    const summaryRaw = getProp("SUMMARY");
    const dtStartRaw = getProp("DTSTART");
    const dtEndRaw = getProp("DTEND");
    const uid = getProp("UID");
    const locationRaw = getProp("LOCATION");
    const rrule = getProp("RRULE");
    const categoriesRaw = getProp("CATEGORIES");

    if (!summaryRaw || !dtStartRaw) continue;

    const summary = unescapeIcalText(summaryRaw);
    const location = locationRaw ? unescapeIcalText(locationRaw) : null;
    const categories = categoriesRaw ? unescapeIcalText(categoriesRaw) : null;

    let startTime: string;
    let endTime: string;

    try {
      startTime = parseICalDateTime(dtStartRaw, getTzid("DTSTART"), calendarTimeZone);
      endTime = dtEndRaw ? parseICalDateTime(dtEndRaw, getTzid("DTEND"), calendarTimeZone) : startTime;
    } catch {
      continue; // Skip events with unparseable dates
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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { ical_url } = await req.json();

    if (!ical_url || typeof ical_url !== "string") {
      return new Response(JSON.stringify({ error: "ical_url is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch the iCal file server-side (bypasses CORS)
    const response = await fetch(ical_url, {
      headers: { "User-Agent": "Unidesk/1.0 (Calendar Sync)" },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `Failed to fetch iCal: ${response.status} ${response.statusText}` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const icalText = await response.text();
    const events = parseIcal(icalText);

    return new Response(JSON.stringify({ events }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
