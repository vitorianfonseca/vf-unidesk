import { useId, useState } from 'react';

import { Input } from '@/components/ui/input';
import { simulateGrade, PASS_MARK, type SimulatorGrade } from '@/lib/grade-simulator';
import { cn } from '@/lib/utils';

interface GradeSimulatorProps {
  grades: SimulatorGrade[];
  language: 'pt' | 'en';
}

const TARGETS = [PASS_MARK, 12, 14, 16];

const copy = {
  pt: {
    title: 'Quanto preciso no que falta?',
    target: 'Quero acabar com',
    open: (needed: string, remaining: string, target: string) => ['Precisas de ', needed, ` nos ${remaining} % que faltam para acabar com ${target}.`],
    secured: (target: string, worst: string) => `Já garantiste ${target}. Mesmo com 0 no que falta, acabas com ${worst}.`,
    unreachable: (target: string, best: string, remaining: string) => `${target} já não é possível: com 20 nos ${remaining} % que faltam, acabas com ${best}.`,
    complete: (final: string) => ['Já está tudo avaliado. Nota final: ', final, '.'],
    noWeights: 'Indica o peso de todas as avaliações para fazer esta conta.',
    assessed: (pct: string) => `${pct} % da nota já avaliados`,
  },
  en: {
    title: 'What do I need on the rest?',
    target: 'I want to finish with',
    open: (needed: string, remaining: string, target: string) => ['You need ', needed, ` on the remaining ${remaining}% to finish with ${target}.`],
    secured: (target: string, worst: string) => `You've secured ${target}. Even with 0 on the rest, you finish with ${worst}.`,
    unreachable: (target: string, best: string, remaining: string) => `${target} is out of reach: with 20 on the remaining ${remaining}%, you finish with ${best}.`,
    complete: (final: string) => ['Everything is graded. Final grade: ', final, '.'],
    noWeights: 'Set a weight on every assessment to run this calculation.',
    assessed: (pct: string) => `${pct}% of the grade assessed`,
  },
} as const;

/** Responde à pergunta que todos os estudantes fazem antes do exame. */
export function GradeSimulator({ grades, language }: GradeSimulatorProps) {
  const t = copy[language];
  const inputId = useId();
  const number = (value: number, digits = 1) =>
    value.toLocaleString(language === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 0, maximumFractionDigits: digits });

  const [targetText, setTargetText] = useState(() => number(PASS_MARK));

  const parsed = Number(targetText.replace(',', '.'));
  const result = simulateGrade(grades, targetText.trim() === '' ? PASS_MARK : parsed);
  const target = number(result.target);
  const remaining = number(result.remainingWeight, 0);

  let sentence;
  let tone: 'neutral' | 'good' | 'bad' = 'neutral';
  if (result.status === 'no-weights') {
    sentence = t.noWeights;
  } else if (result.status === 'complete') {
    const [before, value, after] = t.complete(number(result.final ?? 0));
    sentence = <>{before}<mark className="marker tabular">{value}</mark>{after}</>;
  } else if (result.status === 'secured') {
    tone = 'good';
    sentence = t.secured(target, number(result.worst ?? 0));
  } else if (result.status === 'unreachable') {
    tone = 'bad';
    sentence = t.unreachable(target, number(result.best ?? 0), remaining);
  } else {
    const [before, value, after] = t.open(number(result.needed ?? 0), remaining, target);
    sentence = <>{before}<mark className="marker tabular">{value}</mark>{after}</>;
  }

  const showTarget = result.status !== 'no-weights' && result.status !== 'complete';

  return (
    <section aria-labelledby={`${inputId}-title`} className="rounded-xl border border-border bg-card p-5">
      <h2 id={`${inputId}-title`} className="section-label font-sans tracking-normal">{t.title}</h2>

      <p
        role="status"
        className={cn(
          'font-display mt-3 text-[20px] leading-snug sm:text-[22px]',
          tone === 'good' && 'text-success',
          tone === 'bad' && 'text-destructive',
          tone === 'neutral' && 'text-foreground',
        )}
      >
        {sentence}
      </p>

      {showTarget && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label htmlFor={inputId} className="text-sm text-muted-foreground">{t.target}</label>
          <Input
            id={inputId}
            inputMode="decimal"
            value={targetText}
            onChange={(event) => setTargetText(event.target.value.replace(/[^0-9.,]/g, '').slice(0, 5))}
            className="tabular h-8 w-16 px-2 text-center"
          />
          <div className="flex flex-wrap gap-1.5">
            {TARGETS.map((value) => {
              const active = Math.abs(result.target - value) < 0.001;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTargetText(number(value))}
                  className={cn(
                    'tabular h-8 rounded-full border px-3 text-[13px] font-medium transition-colors duration-150',
                    active ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                  )}
                >
                  {number(value)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {result.status !== 'no-weights' && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden>
            <div className="h-full rounded-full bg-foreground" style={{ width: `${result.assessedWeight}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{t.assessed(number(result.assessedWeight, 0))}</p>
        </div>
      )}
    </section>
  );
}
