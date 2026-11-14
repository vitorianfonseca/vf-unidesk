import { format } from "date-fns";
import { CalendarOff, MapPin } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import type { ClassOccurrence } from "@/lib/today";
import { cn } from "@/lib/utils";
import type { TodayCopy } from "./copy";
import { Panel } from "./Panel";

interface ScheduleEvent {
  id: string;
  title: string;
  location: string | null;
  subject_id: string | null;
}

interface DayScheduleProps {
  copy: TodayCopy;
  now: Date;
  classes: ClassOccurrence<ScheduleEvent>[];
  colorOf: (subjectId: string | null) => string;
}

/** As aulas de hoje em linha do tempo. A que está a decorrer ou vem a seguir fica destacada. */
export function DaySchedule({ copy, now, classes, colorOf }: DayScheduleProps) {
  const current = classes.find((c) => c.end.getTime() > now.getTime());

  return (
    <Panel title={copy.yourDay} link={{ to: '/horario', label: copy.fullSchedule }} flush>
      {classes.length === 0 ? (
        <EmptyState size="compact" icon={CalendarOff} title={copy.noClassesTitle} description={copy.noClassesBody} />
      ) : (
        <ol className="pb-2">
          {classes.map((occ) => {
            const finished = occ.end.getTime() <= now.getTime();
            const isCurrent = occ === current;
            const ongoing = isCurrent && occ.start.getTime() <= now.getTime();
            return (
              <li
                key={`${occ.event.id}-${occ.start.getTime()}`}
                className={cn("flex items-stretch gap-4 px-5 py-3", isCurrent && "bg-secondary/70")}
              >
                <div className={cn("tabular w-[92px] shrink-0 pt-0.5 text-sm", finished ? "text-muted-foreground" : "text-foreground")}>
                  <span className="font-semibold">{format(occ.start, 'HH:mm')}</span>
                  <span className="text-muted-foreground"> – {format(occ.end, 'HH:mm')}</span>
                </div>
                <span
                  aria-hidden
                  className={cn("w-1 shrink-0 rounded-full", finished && "opacity-35")}
                  style={{ background: colorOf(occ.event.subject_id) }}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-[15px] font-medium", finished ? "text-muted-foreground line-through decoration-1" : "text-foreground")}>
                    {occ.event.title}
                  </p>
                  {occ.event.location && (
                    <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" aria-hidden />
                      {occ.event.location}
                    </p>
                  )}
                </div>
                {isCurrent && (
                  <span className="self-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                    {ongoing ? copy.now : copy.next}
                  </span>
                )}
                {finished && <span className="self-center text-xs text-muted-foreground">{copy.done}</span>}
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}

