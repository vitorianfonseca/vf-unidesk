import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format, formatDistanceStrict } from "date-fns";
import { enGB, pt as ptLocale } from "date-fns/locale";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { toast } from "sonner";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Deck3D } from "@/components/motion/Deck3D";
import { SubjectFace } from "@/components/editorial/SubjectFace";
import { Skeleton } from "@/components/ui/skeleton";
import { useAcademicEvents } from "@/hooks/use-academic-events";
import { useAssignments, useUpdateAssignmentStatus } from "@/hooks/use-assignments";
import { useAttendance } from "@/hooks/use-attendance";
import { useCountUp } from "@/hooks/use-count-up";
import { useExams } from "@/hooks/use-exams";
import { useGrades } from "@/hooks/use-grades";
import { useNow } from "@/hooks/use-now";
import { useSubjects } from "@/hooks/use-subjects";
import { useLanguage } from "@/hooks/useLanguage";
import { useProfile } from "@/hooks/useProfile";
import { subjectShortName } from "@/lib/subject-color";
import { attendanceRate, classesOn, nextClass, overallAverage, subjectAverage, subjectsAtRisk, upcomingDeadlines, upcomingExams } from "@/lib/today";
import { cn } from "@/lib/utils";

const copy = {
  pt: {
    hello: (h: number, name?: string | null) => `${h < 6 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite'}${name ? `, ${name}` : ''}.`,
    noClasses: 'Hoje não tens aulas.',
    classesToday: (n: number) => (n === 1 ? 'Tens 1 aula hoje' : `Tens ${n} aulas hoje`),
    due: (n: number) => (n === 1 ? '1 entrega esta semana' : `${n} entregas esta semana`),
    nothingDue: 'e nada para entregar esta semana.',
    and: 'e',
    now: 'A decorrer', next: 'A seguir', until: 'até às', starts: 'Começa', room: 'Sala',
    freeTitle: 'Sem aulas à vista', freeBody: 'Nada marcado nos próximos sete dias.',
    exam: 'Próximo exame', days: (n: number) => (n === 1 ? 'dia' : 'dias'), today: 'É hoje', noExam: 'Nenhum exame marcado', addExam: 'Marcar exame',
    average: 'Média', of20: 'em 20', noGrades: 'Ainda sem notas', addGrade: 'Registar notas',
    attendance: 'Presenças', allGood: 'Em dia em todas as cadeiras', noRecords: 'Ainda sem registos', below: 'abaixo do mínimo', limit: 'no limite',
    toDeliver: 'Para entregar', seeAll: 'Ver tudo', noDue: 'Semana livre de entregas', addTask: 'Criar trabalho',
    rel: (d: number) => (d < 0 ? `Atrasado ${-d} ${-d === 1 ? 'dia' : 'dias'}` : d === 0 ? 'Hoje' : d === 1 ? 'Amanhã' : `Em ${d} dias`),
    done: 'Concluído', undo: 'Anular', failed: 'Não foi possível atualizar o trabalho', markDone: (t: string) => `Concluir "${t}"`,
    day: 'O teu dia', schedule: 'Horário', dayFree: 'Dia livre', finished: 'Terminada',
    subjects: 'Cadeiras', startTitle: 'Começa por criar as tuas cadeiras', startBody: 'Depois este ecrã mostra-te as aulas do dia, as entregas e os exames.', startAction: 'Criar cadeiras',
    errorTitle: 'Não foi possível carregar os teus dados', retry: 'Tentar outra vez',
  },
  en: {
    hello: (h: number, name?: string | null) => `${h < 6 ? 'Good evening' : h < 12 ? 'Good morning' : h < 20 ? 'Good afternoon' : 'Good evening'}${name ? `, ${name}` : ''}.`,
    noClasses: 'No classes today.',
    classesToday: (n: number) => (n === 1 ? 'You have 1 class today' : `You have ${n} classes today`),
    due: (n: number) => (n === 1 ? '1 deadline this week' : `${n} deadlines this week`),
    nothingDue: 'and nothing due this week.',
    and: 'and',
    now: 'Happening now', next: 'Up next', until: 'until', starts: 'Starts', room: 'Room',
    freeTitle: 'No classes ahead', freeBody: 'Nothing scheduled in the next seven days.',
    exam: 'Next exam', days: (n: number) => (n === 1 ? 'day' : 'days'), today: "It's today", noExam: 'No exams scheduled', addExam: 'Add exam',
    average: 'Average', of20: 'out of 20', noGrades: 'No grades yet', addGrade: 'Record grades',
    attendance: 'Attendance', allGood: 'On track in every course', noRecords: 'No records yet', below: 'below minimum', limit: 'at the limit',
    toDeliver: 'Due soon', seeAll: 'See all', noDue: 'No deadlines this week', addTask: 'Add assignment',
    rel: (d: number) => (d < 0 ? `${-d} ${-d === 1 ? 'day' : 'days'} overdue` : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`),
    done: 'Completed', undo: 'Undo', failed: "Couldn't update the assignment", markDone: (t: string) => `Complete "${t}"`,
    day: 'Your day', schedule: 'Schedule', dayFree: 'Free day', finished: 'Finished',
    subjects: 'Courses', startTitle: 'Start by adding your courses', startBody: 'Then this screen shows today’s classes, deadlines and exams.', startAction: 'Add courses',
    errorTitle: "Couldn't load your data", retry: 'Try again',
  },
} as const;

const Index = () => {
  const { language } = useLanguage();
  const t = copy[language];
  const locale = language === 'pt' ? ptLocale : enGB;
  const now = useNow();
  const navigate = useNavigate();
  const { profile } = useProfile();
  const [card, setCard] = useState<number | null>(null);

  const subjectsQ = useSubjects();
  const eventsQ = useAcademicEvents();
  const assignmentsQ = useAssignments();
  const examsQ = useExams();
  const attendanceQ = useAttendance();
  const gradesQ = useGrades();
  const updateStatus = useUpdateAssignmentStatus();

  const queries = [subjectsQ, eventsQ, assignmentsQ, examsQ, attendanceQ, gradesQ];
  const loading = queries.some((q) => q.isLoading);
  const failed = queries.some((q) => q.error);

  const subjects = useMemo(() => subjectsQ.subjects ?? [], [subjectsQ.subjects]);
  const events = useMemo(() => eventsQ.events ?? [], [eventsQ.events]);
  const assignments = useMemo(() => assignmentsQ.assignments ?? [], [assignmentsQ.assignments]);
  const exams = useMemo(() => examsQ.exams ?? [], [examsQ.exams]);
  const records = useMemo(() => attendanceQ.records ?? [], [attendanceQ.records]);
  const grades = useMemo(() => gradesQ.grades ?? [], [gradesQ.grades]);

  const byId = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const labelOf = (id: string | null) => { const s = id ? byId.get(id) : null; return s ? subjectShortName(s) : null; };

  const today = classesOn(events, now);
  const upcoming = nextClass(events, now);
  const deadlines = upcomingDeadlines(assignments, now);
  const risks = useMemo(() => subjectsAtRisk(subjects, records), [subjects, records]);
  const average = useMemo(() => overallAverage(subjects, grades), [subjects, grades]);
  const averageShown = useCountUp(average);
  const num = (v: number, d = 1) => v.toLocaleString(language === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });

  const complete = (task: { id: string; title: string }) => {
    updateStatus.mutate({ id: task.id, status: 'completed' }, {
      onSuccess: () => toast.success(t.done, { description: task.title, action: { label: t.undo, onClick: () => updateStatus.mutate({ id: task.id, status: 'pending' }) } }),
      onError: () => toast.error(t.failed),
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div aria-busy="true">
          <Skeleton className="h-24 w-2/3" />
          <Skeleton className="mt-3 h-24 w-1/2" />
          <div className="mt-16 grid gap-10 md:grid-cols-3">
            <Skeleton className="h-40" /><Skeleton className="h-40" /><Skeleton className="h-40" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (failed) {
    return (
      <DashboardLayout>
        <div role="alert" className="py-24">
          <p className="t-thin text-[56px] normal-case">{t.errorTitle}</p>
          <button type="button" onClick={() => window.location.reload()} className="link-line mt-6 text-[15px]">{t.retry}</button>
        </div>
      </DashboardLayout>
    );
  }

  const hour = now.getHours();
  const [heavy, thin] = language === 'pt'
    ? [hour < 6 || hour >= 20 ? 'Boa noite' : hour < 12 ? 'Bom dia' : 'Boa tarde', profile?.first_name || 'por aqui']
    : [hour < 6 || hour >= 20 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon', profile?.first_name || 'there'];
  const weekday = format(now, 'EEEE', { locale }).replace(/-feira$/, '').replace(/^./, (c) => c.toUpperCase());

  const examList = upcomingExams(exams, now).slice(0, 4);
  const allDeadlines = upcomingDeadlines(assignments, now, 60);

  // Uma linha por cadeira: média, presenças e o que vem a seguir.
  const rows = subjects.map((s) => {
    const avg = subjectAverage(grades.filter((g) => g.subject_id === s.id));
    const rate = attendanceRate(records.filter((r) => r.subject_id === s.id));
    const min = s.min_attendance_pct ?? 0;
    const due = allDeadlines.find((d) => d.item.subject_id === s.id);
    const ex = upcomingExams(exams.filter((e) => e.subject_id === s.id), now)[0];
    const nextUp = due && (!ex || due.days <= ex.days)
      ? { title: due.item.title, days: due.days, overdue: due.overdue }
      : ex ? { title: ex.item.title, days: ex.days, overdue: false } : null;
    return { s, avg, rate, min, nextUp };
  });

  // Começa no meio do baralho, para haver cartões dos dois lados.
  const activeCard = Math.min(card ?? Math.floor((rows.length - 1) / 2), Math.max(rows.length - 1, 0));

  const colTitle = "mb-3 flex items-baseline justify-between gap-3";

  return (
    <DashboardLayout>
      {/* ── Abertura: a saudação em grande e as cadeiras num leque de cartas ─ */}
      <section className="grid grid-cols-1 items-center gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div>
          <p className="t-label mb-5">{format(now, language === 'pt' ? "d 'de' MMMM 'de' yyyy" : 'd MMMM yyyy', { locale })}</p>
          <div className="relative w-fit">
            <h1 className="relative z-[1]">
              <span className="rise block"><span className="t-heavy block text-[clamp(52px,7.2vw,116px)]">{heavy}</span></span>
              <span className="rise block" data-d="1"><span className="t-thin block text-[clamp(52px,7.2vw,116px)]">{thin}</span></span>
            </h1>
            <span aria-hidden className="t-script draw absolute bottom-[-0.2em] left-[34%] z-[2] whitespace-nowrap text-[clamp(84px,10.5vw,170px)]" style={{ rotate: '-7deg' }}>
              {weekday}
            </span>
          </div>
          {subjects.length > 0 && (
            <>
              <p className="relative z-[3] mt-12 max-w-sm text-[17px] leading-relaxed text-[hsl(var(--ink))]">
                {today.length === 0 ? t.noClasses : t.classesToday(today.length)}{' '}
                {deadlines.length === 0 ? t.nothingDue : `${today.length > 0 ? `${t.and} ` : ''}${t.due(deadlines.length)}.`}
              </p>
              <div className="relative z-[3] mt-6 flex flex-wrap items-center gap-2">
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate('/trabalhos')}><Plus className="h-4 w-4" />{language === 'pt' ? 'Entrega' : 'Assignment'}</Button>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate('/notas')}><Plus className="h-4 w-4" />{language === 'pt' ? 'Nota' : 'Grade'}</Button>
                <Button size="sm" className="gap-1.5" onClick={() => navigate('/horario')}>{t.schedule}<ArrowUpRight className="h-4 w-4" /></Button>
              </div>
            </>
          )}
        </div>

        {subjects.length > 0 && (
          <div className="hidden lg:block">
            <Deck3D
              ariaLabel={t.subjects}
              active={activeCard}
              onActiveChange={setCard}
              onOpen={(slug) => navigate(`/cadeiras/${slug}`)}
              cardWidth={260}
              cardHeight={340}
              items={rows.map(({ s, avg, rate }, i) => ({
                id: s.slug,
                label: s.name,
                face: (
                  <SubjectFace
                    index={i}
                    short={subjectShortName(s)}
                    name={s.name}
                    professor={s.professor}
                    stats={[
                      ...(avg !== null ? [{ label: t.average, value: num(avg) }] : []),
                      ...(rate !== null ? [{ label: t.attendance, value: `${rate}%` }] : []),
                    ]}
                  />
                ),
              }))}
            />
            <p className="t-label mt-2 text-center">
              <span className="t-num mr-2 text-[15px]">{activeCard + 1} / {rows.length}</span>
              {language === 'pt' ? 'Escolhe uma cadeira' : 'Pick a course'}
            </p>
          </div>
        )}
      </section>

      {subjects.length === 0 ? (
        <div className="mt-8 border-t hair pt-8">
          <p className="t-thin text-[40px] normal-case">{t.startTitle}</p>
          <p className="mt-3 max-w-sm text-muted-foreground">{t.startBody}</p>
          <button type="button" onClick={() => navigate('/cadeiras')} className="link-line mt-5 text-[15px]"><Plus className="h-4 w-4" />{t.startAction}</button>
        </div>
      ) : (
        <>
          {/* ── Hoje, entregas e exames, lado a lado ────────────────────────── */}
          <section className="mt-14 grid grid-cols-1 border-y hair lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] lg:divide-x lg:divide-[hsl(var(--ink)/0.14)]">
            <div className="py-5 lg:pr-7">
              <div className={colTitle}>
                <h2 className="t-label">{language === 'pt' ? 'Hoje' : 'Today'}</h2>
                <Link to="/horario" className="link-line text-[13px]">{t.schedule}</Link>
              </div>
              {today.length === 0 ? (
                <p className="py-2 text-[15px] text-muted-foreground">
                  {t.dayFree}.{upcoming ? ` ${t.next}: ${upcoming.event.title}, ${format(upcoming.start, "EEEE HH:mm", { locale })}.` : ''}
                </p>
              ) : (
                <ol>
                  {today.map((occ) => {
                    const over = occ.end.getTime() <= now.getTime();
                    const live = !over && occ.start.getTime() <= now.getTime();
                    const isNext = !over && !live && upcoming?.event.id === occ.event.id && upcoming.start.getTime() === occ.start.getTime();
                    return (
                      <li key={`${occ.event.id}-${occ.start.getTime()}`} className={cn("flex items-center gap-4 border-t hair py-2.5 first:border-t-0", over && "opacity-45")}>
                        <span className="t-num w-[58px] shrink-0 text-[24px]">{format(occ.start, 'HH:mm')}</span>
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-[15px] font-medium text-[hsl(var(--ink))]", over && "line-through decoration-1")}>{occ.event.title}</p>
                          <p className="text-[12.5px] text-muted-foreground">{t.until} {format(occ.end, 'HH:mm')}{occ.event.location ? ` · ${occ.event.location}` : ''}</p>
                        </div>
                        {live && <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[12px] font-medium text-[hsl(var(--ink))]"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[hsl(var(--ink))]" />{t.now}</span>}
                        {isNext && <span className="shrink-0 text-[12.5px] font-medium text-[hsl(var(--ink))]">{formatDistanceStrict(occ.start, now, { addSuffix: true, locale })}</span>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="border-t hair py-5 lg:border-t-0 lg:px-7">
              <div className={colTitle}>
                <h2 className="t-label">{t.toDeliver}{deadlines.length > 0 && <span className="ml-1.5 text-[hsl(var(--ink))]">{deadlines.length}</span>}</h2>
                <Link to="/trabalhos" className="link-line text-[13px]">{t.seeAll}</Link>
              </div>
              {deadlines.length === 0 ? <p className="py-2 text-[15px] text-muted-foreground">{t.noDue}.</p> : (
                <ul>
                  {deadlines.slice(0, 5).map(({ item, date, days, overdue }) => (
                    <li key={item.id} className="flex items-center gap-3 border-t hair py-2.5 first:border-t-0">
                      <button
                        type="button"
                        aria-label={t.markDone(item.title)}
                        disabled={updateStatus.isPending}
                        onClick={() => complete(item)}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--ink)/0.35)] text-transparent transition-all duration-200 hover:border-primary hover:bg-primary hover:text-[hsl(var(--ink))]"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-[hsl(var(--ink))]">{item.title}</p>
                        <p className="text-[12.5px] text-muted-foreground">{labelOf(item.subject_id) ? `${labelOf(item.subject_id)} · ` : ''}{format(date, language === 'pt' ? "EEE, d 'de' MMM" : 'EEE, d MMM', { locale })}</p>
                      </div>
                      <span className={cn("shrink-0 text-[13px] font-medium", overdue ? "text-destructive" : days <= 1 ? "text-[hsl(var(--ink))]" : "text-muted-foreground")}>{t.rel(days)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t hair py-5 lg:border-t-0 lg:pl-7">
              <div className={colTitle}>
                <h2 className="t-label">{language === 'pt' ? 'Exames' : 'Exams'}</h2>
                <Link to="/trabalhos" className="link-line text-[13px]">{t.seeAll}</Link>
              </div>
              {examList.length === 0 ? <p className="py-2 text-[15px] text-muted-foreground">{t.noExam}.</p> : (
                <ul>
                  {examList.map(({ item, date, days }) => (
                    <li key={item.id} className="flex items-center gap-4 border-t hair py-2.5 first:border-t-0">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-[hsl(var(--ink))]">{item.title}</p>
                        <p className="text-[12.5px] text-muted-foreground">{labelOf(item.subject_id) ? `${labelOf(item.subject_id)} · ` : ''}{format(date, language === 'pt' ? "d 'de' MMM, HH:mm" : 'd MMM, HH:mm', { locale })}</p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="t-num text-[26px]">{days}</span>
                        <span className="ml-1 text-[12.5px] text-muted-foreground">{days === 0 ? t.today.toLowerCase() : t.days(days)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* ── As cadeiras numa tabela: média, presenças e o que vem a seguir ─ */}
          <section className="mt-8">
            <div className="mb-1 flex items-baseline justify-between gap-4">
              <h2 className="t-label">{t.subjects}</h2>
              <p className="text-[13px] text-muted-foreground">
                {average !== null && <>{t.average} <span className="t-num ml-1 text-[22px]">{num(averageShown ?? 0)}</span> <span className="ml-0.5">{t.of20}</span></>}
              </p>
            </div>
            <div className="hidden grid-cols-[minmax(0,1.5fr)_90px_minmax(0,1fr)_minmax(0,1.4fr)_20px] gap-x-6 border-b hair pb-2 text-[12.5px] text-muted-foreground md:grid">
              <span>{language === 'pt' ? 'Cadeira' : 'Course'}</span>
              <span className="text-right">{t.average}</span>
              <span>{t.attendance}</span>
              <span>{language === 'pt' ? 'A seguir' : 'Up next'}</span>
              <span />
            </div>
            <ul>
              {rows.map(({ s, avg, rate, min, nextUp }) => {
                const low = rate !== null && min > 0 && rate < min;
                return (
                  <li key={s.id} className="border-b hair">
                    <Link to={`/cadeiras/${s.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-3 transition-colors hover:bg-[hsl(var(--ink)/0.03)] md:grid-cols-[minmax(0,1.5fr)_90px_minmax(0,1fr)_minmax(0,1.4fr)_20px]">
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span className="t-thin w-[62px] shrink-0 text-[24px]">{subjectShortName(s)}</span>
                        <span className="truncate text-[15px] font-medium text-[hsl(var(--ink))]">{s.name}</span>
                      </span>
                      <span className={cn("t-num text-right text-[24px]", avg === null && "opacity-30")}>{avg === null ? '—' : num(avg)}</span>
                      <span className="col-span-2 flex items-center gap-3 md:col-span-1">
                        <span className="relative block h-[5px] flex-1 overflow-hidden rounded-full bg-[hsl(var(--ink)/0.1)]">
                          {rate !== null && <i className={cn("bar-grow absolute inset-y-0 left-0 block rounded-full", low ? "bg-[hsl(var(--ink))]" : "bg-primary")} style={{ width: `${Math.min(rate, 100)}%` }} />}
                        </span>
                        <span className={cn("w-[42px] shrink-0 text-right text-[13px] tabular-nums", low ? "font-semibold text-[hsl(var(--ink))]" : "text-muted-foreground")}>{rate === null ? '—' : `${rate}%`}</span>
                      </span>
                      <span className="col-span-2 min-w-0 truncate text-[13.5px] text-muted-foreground md:col-span-1">
                        {nextUp ? (
                          <>
                            <span className="text-[hsl(var(--ink))]">{nextUp.title}</span>
                            <span className={cn("ml-2", nextUp.overdue && "text-destructive")}>{t.rel(nextUp.days).toLowerCase()}</span>
                          </>
                        ) : '—'}
                      </span>
                      <ArrowUpRight className="hidden h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[hsl(var(--ink))] md:block" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            {risks.length > 0 && (
              <p className="mt-3 text-[13px] text-muted-foreground">
                {t.attendance}: {risks.slice(0, 3).map((r) => `${subjectShortName(r.subject)} ${r.rate}% (${r.level === 'danger' ? t.below : t.limit})`).join(' · ')}.
              </p>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
};

export default Index;
