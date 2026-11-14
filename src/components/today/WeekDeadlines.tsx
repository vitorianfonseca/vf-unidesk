import { format } from "date-fns";
import { enGB, pt } from "date-fns/locale";
import { ClipboardCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import type { Deadline } from "@/lib/today";
import { cn } from "@/lib/utils";
import type { Lang, TodayCopy } from "./copy";
import { Panel } from "./Panel";

interface Task {
  id: string;
  title: string;
  subject_id: string | null;
}

interface WeekDeadlinesProps {
  copy: TodayCopy;
  lang: Lang;
  deadlines: Deadline<Task>[];
  subjectLabel: (subjectId: string | null) => string | null;
  colorOf: (subjectId: string | null) => string;
  onComplete: (task: Task) => void;
  pendingId?: string | null;
}

/** O que há para entregar: primeiro o que está em atraso, depois por data. */
export function WeekDeadlines({ copy, lang, deadlines, subjectLabel, colorOf, onComplete, pendingId }: WeekDeadlinesProps) {
  const navigate = useNavigate();
  const locale = lang === 'pt' ? pt : enGB;

  return (
    <Panel title={copy.toDeliver} link={{ to: '/trabalhos', label: copy.allTasks }} flush>
      {deadlines.length === 0 ? (
        <EmptyState
          size="compact"
          icon={ClipboardCheck}
          title={copy.noDeadlinesTitle}
          description={copy.noDeadlinesBody}
          action={{ label: copy.addTask, onClick: () => navigate('/trabalhos') }}
        />
      ) : (
        <ul className="pb-2">
          {deadlines.map(({ item, date, days, overdue }) => {
            const label = subjectLabel(item.subject_id);
            const urgent = overdue || days <= 1;
            return (
              <li key={item.id} className="flex items-center gap-3 px-5 py-2.5">
                <Checkbox
                  aria-label={copy.markDone(item.title)}
                  disabled={pendingId === item.id}
                  checked={false}
                  onCheckedChange={() => onComplete(item)}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium text-foreground">{item.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    {label && (
                      <>
                        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: colorOf(item.subject_id) }} />
                        <span className="font-medium">{label}</span>
                        <span aria-hidden>·</span>
                      </>
                    )}
                    <span className="truncate">{format(date, lang === 'pt' ? "EEE, d 'de' MMM" : 'EEE, d MMM', { locale })}</span>
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    overdue ? "bg-destructive-soft text-destructive" : urgent ? "bg-warning-soft text-warning" : "bg-secondary text-muted-foreground",
                  )}
                >
                  {copy.relative(days, overdue)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
