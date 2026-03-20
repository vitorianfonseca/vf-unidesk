import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ParsedEvent {
  title: string;
  start_time: string;
  end_time: string;
  location: string | null;
  is_recurring: boolean;
  recurrence_rule: string | null;
  external_uid: string;
}

function parseICalDateTime(value: string): string {
  // Strip TZID parameter if present (DTSTART;TZID=Europe/Lisbon:...)
  const rawValue = value.includes(":") ? value.split(":").slice(1).join(":") : value;
  const v = rawValue.trim();

  if (v.length === 8) {
    // Date only: YYYYMMDD — treat as midnight UTC
    return `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T00:00:00.000Z`;
  }

  // YYYYMMDDTHHMMSSZ or YYYYMMDDTHHMMSS
  const year = v.slice(0, 4);
  const month = v.slice(4, 6);
  const day = v.slice(6, 8);
  const hour = v.slice(9, 11);
  const min = v.slice(11, 13);
  const sec = v.slice(13, 15) || "00";
  const isUtc = v.endsWith("Z");

  return new Date(`${year}-${month}-${day}T${hour}:${min}:${sec}${isUtc ? "Z" : ""}`).toISOString();
}

function extractByDay(rrule: string): string | null {
  const match = rrule.match(/BYDAY=([^;]+)/);
  return match ? `BYDAY=${match[1]}` : null;
}

function parseIcal(text: string): ParsedEvent[] {
  const events: ParsedEvent[] = [];

  // Split into VEVENT blocks
  const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = veventRegex.exec(text)) !== null) {
    const block = match[1];

    // Helper: get property value (handles multi-line folding and PARAM;VALUE style)
    const getProp = (name: string): string | null => {
      const regex = new RegExp(`^${name}[;:][^\r\n]*(?:\r?\n[ \t][^\r\n]*)*`, "m");
      const m = block.match(regex);
      if (!m) return null;
      // Unfold multi-line values
      const unfolded = m[0].replace(/\r?\n[ \t]/g, "");
      // Remove property name + params up to first colon
      const colonIdx = unfolded.indexOf(":");
      return colonIdx >= 0 ? unfolded.slice(colonIdx + 1).trim() : null;
    };

    const summary = getProp("SUMMARY");
    const dtStartRaw = getProp("DTSTART");
    const dtEndRaw = getProp("DTEND");
    const uid = getProp("UID");
    const location = getProp("LOCATION");
    const rrule = getProp("RRULE");

    if (!summary || !dtStartRaw) continue;

    let startTime: string;
    let endTime: string;

    try {
      startTime = parseICalDateTime(dtStartRaw);
      endTime = dtEndRaw ? parseICalDateTime(dtEndRaw) : startTime;
    } catch {
      continue; // Skip events with unparseable dates
    }

    events.push({
      title: summary,
      start_time: startTime,
      end_time: endTime,
      location: location || null,
      is_recurring: !!rrule,
      recurrence_rule: rrule ? extractByDay(rrule) : null,
      external_uid: uid || `${summary}-${startTime}`,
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
