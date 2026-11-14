import { Link } from "react-router-dom";
import { CircleCheck } from "lucide-react";

import type { AttendanceRisk } from "@/lib/today";
import { subjectColor } from "@/lib/subject-color";
import { cn } from "@/lib/utils";
import type { TodayCopy } from "./copy";
import { Panel } from "./Panel";

interface RiskSubject {
  id: string;
  name: string;
  slug: string;
  color?: string | null;
  min_attendance_pct?: number | null;
}

interface AttendancePanelProps {
  copy: TodayCopy;
  risks: AttendanceRisk<RiskSubject>[];
  hasRecords: boolean;
}

/** Só as cadeiras que precisam de atenção. Se está tudo bem, diz isso numa linha. */
export function AttendancePanel({ copy, risks, hasRecords }: AttendancePanelProps) {
  return (
    <Panel title={copy.attendance}>
      {risks.length === 0 ? (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          {hasRecords && <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />}
          {hasRecords ? copy.attendanceOk : copy.attendanceEmpty}
        </p>
      ) : (
        <ul className="space-y-4">
          {risks.map(({ subject, rate, level }) => {
            const minimum = subject.min_attendance_pct ?? 0;
            return (
              <li key={subject.id}>
                <Link to={`/cadeiras/${subject.slug}`} className="group block">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-[15px] font-medium text-foreground">
                      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: subjectColor(subject) }} />
                      <span className="truncate group-hover:underline">{subject.name}</span>
                    </span>
                    <span className="tabular shrink-0 text-[15px] font-semibold text-foreground">{rate} %</span>
                  </div>
                  {/* Barra com a marca do mínimo exigido */}
                  <div className="relative mt-2 h-1.5 rounded-full bg-secondary">
                    <div
                      className={cn("h-full rounded-full", level === 'danger' ? "bg-destructive" : "bg-warning")}
                      style={{ width: `${Math.min(rate, 100)}%` }}
                    />
                    <span aria-hidden className="absolute -top-1 h-3.5 w-px bg-foreground" style={{ left: `${Math.min(minimum, 100)}%` }} />
                  </div>
                  <p className={cn("mt-1.5 text-[13px]", level === 'danger' ? "text-destructive" : "text-warning")}>
                    {level === 'danger' ? copy.belowMinimum : copy.atLimit}
                    <span className="text-muted-foreground"> · {copy.minimum(minimum)}</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
