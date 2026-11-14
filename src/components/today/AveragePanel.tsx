import { TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "@/components/ui/empty-state";
import type { Lang, TodayCopy } from "./copy";
import { Panel } from "./Panel";

interface AveragePanelProps {
  copy: TodayCopy;
  lang: Lang;
  average: number | null;
  /** Média de cada cadeira com notas, 0–20. */
  bySubject: { id: string; label: string; name: string; color: string; average: number }[];
}

const PASS_MARK = 9.5;

/** A média geral e, por baixo, uma barra por cadeira com a linha dos 9,5. */
export function AveragePanel({ copy, lang, average, bySubject }: AveragePanelProps) {
  const navigate = useNavigate();
  const number = (value: number) =>
    value.toLocaleString(lang === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <Panel title={copy.average} link={average !== null ? { to: '/notas', label: copy.allGrades } : undefined}>
      {average === null ? (
        <EmptyState
          size="compact"
          className="px-0 pb-2 pt-4"
          icon={TrendingUp}
          title={copy.noGradesTitle}
          description={copy.noGradesBody}
          action={{ label: copy.allGrades, onClick: () => navigate('/notas') }}
        />
      ) : (
        <div>
          <p className="flex items-baseline gap-2">
            <span className="font-display tabular text-[40px] font-semibold leading-none text-foreground">{number(average)}</span>
            <span className="text-sm text-muted-foreground">{copy.outOf20}</span>
          </p>
          <ul className="mt-5 space-y-2.5" aria-label={copy.subjects}>
            {bySubject.map((s) => (
              <li key={s.id} className="flex items-center gap-3" title={s.name}>
                <span className="w-9 shrink-0 text-xs font-semibold text-muted-foreground">{s.label}</span>
                <div className="relative h-2 flex-1 rounded-full bg-secondary">
                  <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(s.average / 20, 1)) * 100}%`, background: s.color }} />
                  <span aria-hidden className="absolute -top-1 h-4 w-px bg-foreground/60" style={{ left: `${(PASS_MARK / 20) * 100}%` }} />
                </div>
                <span className="tabular w-9 shrink-0 text-right text-[13px] font-medium text-foreground">{number(s.average)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden className="h-3 w-px bg-foreground/60" />
            {copy.passMark}
          </p>
        </div>
      )}
    </Panel>
  );
}
