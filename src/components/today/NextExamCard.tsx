import { format } from "date-fns";
import { enGB, pt } from "date-fns/locale";
import { GraduationCap, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "@/components/ui/empty-state";
import type { Lang, TodayCopy } from "./copy";
import { Panel } from "./Panel";

interface NextExamCardProps {
  copy: TodayCopy;
  lang: Lang;
  exam: { item: { title: string; room: string | null; subject_id: string | null }; date: Date; days: number } | null;
  subjectName: (subjectId: string | null) => string | null;
  colorOf: (subjectId: string | null) => string;
}

/** Contagem para o próximo exame. O número de dias é o que se lê primeiro. */
export function NextExamCard({ copy, lang, exam, subjectName, colorOf }: NextExamCardProps) {
  const navigate = useNavigate();
  const locale = lang === 'pt' ? pt : enGB;

  return (
    <Panel title={copy.nextExam} link={exam ? { to: '/trabalhos', label: copy.allTasks } : undefined}>
      {!exam ? (
        <EmptyState
          size="compact"
          className="px-0 pb-2 pt-4"
          icon={GraduationCap}
          title={copy.noExamTitle}
          description={copy.noExamBody}
          action={{ label: copy.addExam, onClick: () => navigate('/trabalhos') }}
        />
      ) : (
        <div>
          <p className="font-display tabular text-[40px] font-semibold leading-none text-foreground">{copy.daysLeft(exam.days)}</p>
          <div className="mt-4 flex items-start gap-3">
            <span aria-hidden className="mt-1 h-9 w-1 shrink-0 rounded-full" style={{ background: colorOf(exam.item.subject_id) }} />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium text-foreground">{exam.item.title}</p>
              <p className="truncate text-[13px] text-muted-foreground">{subjectName(exam.item.subject_id)}</p>
            </div>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
            <span>{format(exam.date, lang === 'pt' ? "EEEE, d 'de' MMMM 'às' HH:mm" : "EEEE, d MMMM 'at' HH:mm", { locale })}</span>
            {exam.item.room && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                {exam.item.room}
              </span>
            )}
          </p>
        </div>
      )}
    </Panel>
  );
}
