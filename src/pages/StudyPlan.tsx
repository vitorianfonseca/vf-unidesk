import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, RefreshCw, BookOpen, Pencil, X, Check, Trash2, Pin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { generateStudyPlan, revisePlan } from '@/services/ai/study-plan-ai.service';
import type { StudyPlanData, StudySession } from '@/services/ai/study-plan-ai.service';
import { studyPlanService } from '@/services/study-plan.service';

const TIME_OPTIONS = [
  { value: 'any', label: 'Qualquer hora' },
  { value: 'morning', label: 'Manhã' },
  { value: 'afternoon', label: 'Tarde' },
  { value: 'evening', label: 'Noite' },
] as const;

type TimePreference = typeof TIME_OPTIONS[number]['value'];

const SESSION_TYPE_LABEL: Record<StudySession['type'], string> = {
  study: 'Estudo',
  revision: 'Revisão',
  exercise: 'Exercícios',
};

const SESSION_TYPE_COLOR: Record<StudySession['type'], string> = {
  study: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  revision: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  exercise: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' });
}

function formatDateRange(start: string, end: string): string {
  const s = new Date(start + 'T00:00:00');
  const e = new Date(end + 'T00:00:00');
  const sStr = s.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' });
  const eStr = e.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' });
  return `${sStr} – ${eStr}`;
}

function totalHours(sessions: StudySession[]): number {
  return sessions.reduce((sum, s) => sum + s.duration_hours, 0);
}

export default function StudyPlan() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<StudyPlanData | null>(null);

  const [revising, setRevising] = useState(false);
  const [reviseText, setReviseText] = useState('');
  const [isRevising, setIsRevising] = useState(false);

  const [preferredTime, setPreferredTime] = useState<TimePreference>(() => {
    return (localStorage.getItem('study_plan_preferred_time') as TimePreference) ?? 'any';
  });

  const [respectPinned, setRespectPinned] = useState(() => {
    return localStorage.getItem('study_plan_respect_pinned') !== '0';
  });

  useEffect(() => {
    const saved = studyPlanService.load();
    if (saved) setPlan(saved);
  }, []);

  const pinnedCount = plan?.weeks.flatMap(w => w.sessions).filter(s => s.pinned).length ?? 0;

  const handleTimeChange = (val: TimePreference) => {
    setPreferredTime(val);
    localStorage.setItem('study_plan_preferred_time', val);
  };

  const handleRespectPinnedChange = (val: boolean) => {
    setRespectPinned(val);
    localStorage.setItem('study_plan_respect_pinned', val ? '1' : '0');
  };

  const handleTogglePin = (weekNumber: number, sessionIdx: number) => {
    if (!plan) return;
    const updated: StudyPlanData = {
      ...plan,
      weeks: plan.weeks.map(w =>
        w.week_number !== weekNumber ? w : {
          ...w,
          sessions: w.sessions.map((s, i) =>
            i !== sessionIdx ? s : { ...s, pinned: !s.pinned || undefined }
          ),
        }
      ),
    };
    setPlan(updated);
    studyPlanService.save(updated);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const newPlan = await generateStudyPlan(preferredTime, { existingPlan: plan ?? undefined, respectPinned });
      setPlan(newPlan);
      studyPlanService.save(newPlan);
      toast.success('Plano de estudos gerado!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao gerar plano.';
      toast.error(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevise = async () => {
    if (!reviseText.trim() || !plan) return;
    setIsRevising(true);
    try {
      const revised = await revisePlan(plan, reviseText, preferredTime, respectPinned);
      setPlan(revised);
      studyPlanService.save(revised);
      setRevising(false);
      setReviseText('');
      toast.success('Plano revisto!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao rever plano.';
      toast.error(msg);
    } finally {
      setIsRevising(false);
    }
  };

  const handleClear = () => {
    studyPlanService.clear();
    setPlan(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Plano de Estudos</h1>
            <p className="text-muted-foreground text-sm">
              Gerado automaticamente a partir dos teus exames, trabalhos, notas e horário
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {plan && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRevising(v => !v)}
                  disabled={isGenerating || isRevising}
                  className="gap-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Rever
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClear}
                  disabled={isGenerating || isRevising}
                  className="gap-1.5 text-muted-foreground"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || isRevising}
              size="sm"
              className="gap-1.5"
            >
              {isGenerating
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : plan
                  ? <RefreshCw className="h-3.5 w-3.5" />
                  : <Sparkles className="h-3.5 w-3.5" />
              }
              {plan ? 'Regenerar' : 'Gerar Plano'}
            </Button>
          </div>
        </div>

        {/* Time preference + respect pinned toggle */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-muted-foreground/60 shrink-0">Horário preferido</span>
          <div className="flex gap-1">
            {TIME_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleTimeChange(opt.value)}
                disabled={isGenerating || isRevising}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs transition-colors disabled:opacity-40',
                  preferredTime === opt.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {pinnedCount > 0 && (
            <>
              <span className="text-muted-foreground/30 text-xs hidden sm:block">·</span>
              <button
                onClick={() => handleRespectPinnedChange(!respectPinned)}
                disabled={isGenerating || isRevising}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors disabled:opacity-40',
                  respectPinned
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                    : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
                title={respectPinned ? 'Sessões fixadas serão preservadas na próxima geração/revisão' : 'Sessões fixadas serão ignoradas'}
              >
                <Pin className="h-3 w-3" />
                {respectPinned
                  ? `${pinnedCount} fixada${pinnedCount !== 1 ? 's' : ''} ativa${pinnedCount !== 1 ? 's' : ''}`
                  : 'fixadas ignoradas'
                }
              </button>
            </>
          )}
        </div>

        {/* Revise panel */}
        {revising && (
          <Card className="p-4 border-primary/30 bg-primary/[0.02]">
            <p className="text-sm font-semibold text-foreground mb-2">Descreve o que mudou</p>
            <p className="text-xs text-muted-foreground mb-3">
              Ex: "Surgiu um exame de AM1 na sexta-feira que vem" ou "O trabalho de P1 passou para 15 de março"
            </p>
            <textarea
              autoFocus
              value={reviseText}
              onChange={e => setReviseText(e.target.value)}
              placeholder="Descreve a alteração..."
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/40 min-h-[80px]"
              disabled={isRevising}
            />
            <div className="flex justify-end gap-2 mt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setRevising(false); setReviseText(''); }}
                disabled={isRevising}
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={handleRevise}
                disabled={!reviseText.trim() || isRevising}
              >
                {isRevising
                  ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                  : <Check className="h-3.5 w-3.5 mr-1" />
                }
                Rever Plano
              </Button>
            </div>
          </Card>
        )}

        {!plan ? (
          <section className="relative rounded-2xl overflow-hidden">
            <div className="absolute inset-0">
              <div
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%),
                    radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%),
                    linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
                  `
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
            </div>
            <div className="relative px-4 sm:px-8 py-8 sm:py-10">
              <p className="text-muted-foreground mb-1 text-sm">Estudo inteligente & personalizado</p>
              <h2 className="text-2xl font-semibold text-foreground mb-3">Plano de Estudos com IA</h2>
              <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">
                A IA analisa as tuas cadeiras, exames marcados, trabalhos, notas anteriores e materiais de estudo
                para gerar um plano semanal personalizado. Prioriza automaticamente as áreas mais urgentes e
                distribui o tempo de forma equilibrada.
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {[
                  'Analisa os teus exames e trabalhos',
                  'Considera as tuas notas anteriores',
                  'Tem em conta os teus materiais',
                  'Respeita o teu horário de aulas',
                  'Revisão antes dos exames',
                  'Revisa quando algo muda',
                ].map(feat => (
                  <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                    <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                    {feat}
                  </span>
                ))}
              </div>
              <Button
                size="sm"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="h-10 px-5 text-[0.9375rem] gap-2"
              >
                {isGenerating
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : <Sparkles className="h-4 w-4" />
                }
                {isGenerating ? 'A gerar...' : 'Gerar Plano com IA'}
              </Button>
            </div>
          </section>
        ) : (
          <div className="space-y-4">
            {/* Reasoning */}
            {plan.reasoning && (
              <Card className="p-4 bg-primary/[0.03] border-primary/20">
                <div className="flex items-start gap-2.5">
                  <BookOpen className="h-4 w-4 text-primary/70 shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/80 leading-relaxed">{plan.reasoning}</p>
                </div>
              </Card>
            )}

            <p className="text-xs text-muted-foreground/50">
              Gerado em {new Date(plan.generated_at).toLocaleDateString('pt-PT', {
                day: 'numeric', month: 'long', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </p>

            {/* Weeks */}
            {plan.weeks.map(week => (
              <Card key={week.week_number} className="overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-border/50 bg-muted/20">
                  <div>
                    <span className="font-semibold text-foreground text-sm">Semana {week.week_number}</span>
                    <span className="text-muted-foreground text-xs ml-2">
                      {formatDateRange(week.start_date, week.end_date)}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {totalHours(week.sessions)}h
                  </span>
                </div>

                <div className="divide-y divide-border/30">
                  {week.sessions.map((session, idx) => (
                    <div key={idx} className="group flex items-start gap-3 px-5 py-3">
                      <div className="shrink-0 w-20 text-xs text-muted-foreground pt-0.5 text-right">
                        {formatDate(session.date)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm text-foreground">{session.subject_name}</span>
                          <span className={cn(
                            "text-[11px] font-medium px-1.5 py-0.5 rounded-full",
                            SESSION_TYPE_COLOR[session.type]
                          )}>
                            {SESSION_TYPE_LABEL[session.type]}
                          </span>
                          <span className="text-xs text-muted-foreground">{session.duration_hours}h</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{session.focus}</p>
                      </div>
                      <button
                        onClick={() => handleTogglePin(week.week_number, idx)}
                        className={cn(
                          'shrink-0 mt-0.5 p-0.5 rounded transition-colors',
                          session.pinned
                            ? 'text-amber-500 dark:text-amber-400'
                            : 'text-transparent group-hover:text-muted-foreground/40 hover:!text-amber-400'
                        )}
                        title={session.pinned ? 'Desafixar sessão' : 'Fixar sessão'}
                      >
                        <Pin className="h-3.5 w-3.5" strokeWidth={session.pinned ? 2.5 : 1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
