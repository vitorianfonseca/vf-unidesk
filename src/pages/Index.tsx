import { useMemo, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format, formatDistanceStrict, isSameDay } from "date-fns";
import { enGB, pt as ptLocale } from "date-fns/locale";
import { ArrowUpRight, BookOpen, CalendarOff, Check, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { useAcademicEvents } from "@/hooks/use-academic-events";
import { useAssignments, useUpdateAssignmentStatus } from "@/hooks/use-assignments";
import { useAttendance } from "@/hooks/use-attendance";
import { useCountUp } from "@/hooks/use-count-up";
import { useExams } from "@/hooks/use-exams";
import { useGrades } from "@/hooks/use-grades";
import { useNow } from "@/hooks/use-now";
import { useSubjects } from "@/hooks/use-subjects";
import { useTilt } from "@/hooks/use-tilt";
import { useLanguage } from "@/hooks/useLanguage";
import { useProfile } from "@/hooks/useProfile";
import { subjectColor, subjectShortName } from "@/lib/subject-color";
import { classesOn, nextClass, nextExam, overallAverage, subjectAverage, subjectsAtRisk, upcomingDeadlines } from "@/lib/today";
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

function Label({ children, to, action }: { children: ReactNode; to?: string; action?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-[13px] font-semibold text-muted-foreground">{children}</h2>
      {to && (
        <Link to={to} className="group inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-[hsl(var(--ink))]">
          {action}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

function Quiet({ text, action, to }: { text: string; action?: string; to?: string }) {
  return (
    <div>
      <p className="text-[15px] text-muted-foreground">{text}</p>
      {action && to && (
        <Link to={to} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-primary">
          <Plus className="h-3.5 w-3.5" />
          {action}
        </Link>
      )}
    </div>
  );
}

const Index = () => {
  const { language } = useLanguage();
  const t = copy[language];
  const locale = language === 'pt' ? ptLocale : enGB;
  const now = useNow();
  const navigate = useNavigate();
  const { profile } = useProfile();
  const tilt = useTilt();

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
  const colorOf = (id: string | null) => subjectColor(id ? byId.get(id) : null);
  const labelOf = (id: string | null) => { const s = id ? byId.get(id) : null; return s ? subjectShortName(s) : null; };

  const today = classesOn(events, now);
  const upcoming = nextClass(events, now);
  const deadlines = upcomingDeadlines(assignments, now);
  const exam = nextExam(exams, now);
  const risks = useMemo(() => subjectsAtRisk(subjects, records), [subjects, records]);
  const average = useMemo(() => overallAverage(subjects, grades), [subjects, grades]);
  const perSubject = useMemo(
    () => subjects
      .map((s) => ({ s, v: subjectAverage(grades.filter((g) => g.subject_id === s.id)) }))
      .filter((x): x is { s: (typeof subjects)[number]; v: number } => x.v !== null),
    [subjects, grades],
  );

  const averageShown = useCountUp(average);
  const examDays = useCountUp(exam ? exam.days : null, 700);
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
        <div className="grid gap-5 lg:grid-cols-12" aria-busy="true">
          <Skeleton className="h-72 rounded-[28px] lg:col-span-8" />
          <Skeleton className="h-72 rounded-[28px] lg:col-span-4" />
          <Skeleton className="h-52 rounded-[28px] lg:col-span-4" />
          <Skeleton className="h-52 rounded-[28px] lg:col-span-4" />
          <Skeleton className="h-52 rounded-[28px] lg:col-span-4" />
        </div>
      </DashboardLayout>
    );
  }

  if (failed) {
    return (
      <DashboardLayout>
        <div className="bento flex flex-col items-center px-6 py-16 text-center" role="alert">
          <p className="serif text-2xl">{t.errorTitle}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:border-primary">
            {t.retry}
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const ongoing = upcoming?.ongoing ?? false;
  const progress = upcoming && ongoing ? Math.min(1, (now.getTime() - upcoming.start.getTime()) / Math.max(upcoming.end.getTime() - upcoming.start.getTime(), 1)) : 0;

  return (
    <DashboardLayout>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-12">
        {/* ── A frase do dia ─────────────────────────────────────────────── */}
        <section
          className="bento relative overflow-hidden px-7 py-8 sm:px-10 sm:py-10 lg:col-span-8"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--px', String((e.clientX - r.left) / r.width - 0.5));
            e.currentTarget.style.setProperty('--py', String((e.clientY - r.top) / r.height - 0.5));
          }}
          onPointerLeave={(e) => { e.currentTarget.style.setProperty('--px', '0'); e.currentTarget.style.setProperty('--py', '0'); }}
        >
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 70% 90% at 82% 18%, hsl(var(--primary) / 0.55), transparent 62%), radial-gradient(ellipse 60% 70% at 55% 110%, hsl(var(--primary) / 0.22), transparent 60%)' }}
          />
          <span
            aria-hidden
            className="wordmark reveal-up pointer-events-none absolute -bottom-6 right-4 hidden select-none whitespace-nowrap text-[clamp(120px,13vw,210px)] text-[hsl(62_46%_26%)] mix-blend-multiply dark:text-[hsl(62_60%_62%)] dark:mix-blend-normal sm:block"
            style={{ rotate: '-5deg', translate: 'calc(var(--px, 0) * -16px) calc(var(--py, 0) * -10px)', transition: 'translate 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            Unidesk
          </span>
          <div className="relative">
            <p className="text-sm font-medium text-muted-foreground">
              {format(now, language === 'pt' ? "EEEE, d 'de' MMMM" : 'EEEE, d MMMM', { locale }).replace(/^./, (c) => c.toUpperCase())}
            </p>
            <h1 className="serif mt-2 text-[40px] font-medium leading-[1.02] sm:text-[60px]">{t.hello(now.getHours(), profile?.first_name)}</h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-foreground">
              {today.length === 0 ? t.noClasses : <><strong className="ink font-semibold">{t.classesToday(today.length)}</strong></>}{' '}
              {deadlines.length === 0 ? t.nothingDue : <>{today.length > 0 ? `${t.and} ` : ''}<strong className="ink font-semibold">{t.due(deadlines.length)}</strong>.</>}
            </p>
            {profile?.course && (
              <p className="mt-6 text-[13px] text-muted-foreground">
                {profile.course}
                {profile.academic_year && profile.current_semester ? ` · ${profile.academic_year}º ano, ${profile.current_semester}º semestre` : ''}
              </p>
            )}
          </div>
        </section>

        {/* ── O cartão escuro: a aula que interessa agora ─────────────────── */}
        <section className="bento bento-ink flex flex-col justify-between overflow-hidden px-7 py-7 lg:col-span-4">
          {upcoming ? (
            <>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[13px] font-medium opacity-80">
                  <span className={cn("h-2 w-2 rounded-full bg-primary", ongoing && "animate-pulse")} />
                  {ongoing ? t.now : t.next}
                </span>
                <span className="text-[13px] opacity-60">
                  {isSameDay(upcoming.start, now) ? '' : format(upcoming.start, 'EEEE', { locale })}
                </span>
              </div>
              <div className="mt-8">
                <p className="serif-face text-[64px] font-medium leading-none tracking-tight">{format(upcoming.start, 'HH:mm')}</p>
                <p className="mt-4 text-[19px] font-medium leading-snug">{upcoming.event.title}</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] opacity-70">
                  {upcoming.event.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{upcoming.event.location}</span>}
                  <span>{ongoing ? `${t.until} ${format(upcoming.end, 'HH:mm')}` : `${t.starts} ${formatDistanceStrict(upcoming.start, now, { addSuffix: true, locale })}`}</span>
                </p>
              </div>
              <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/15" aria-hidden>
                <div className="h-full origin-left rounded-full bg-primary transition-transform duration-700" style={{ transform: `scaleX(${ongoing ? progress : 0.04})` }} />
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <CalendarOff className="h-6 w-6 opacity-60" />
              <p className="mt-4 serif-face text-[30px] leading-tight">{t.freeTitle}</p>
              <p className="mt-2 text-[14px] opacity-70">{t.freeBody}</p>
            </div>
          )}
        </section>

        {subjects.length === 0 ? (
          <section className="bento flex flex-col items-center px-6 py-16 text-center lg:col-span-12">
            <BookOpen className="h-7 w-7 text-muted-foreground" />
            <p className="serif mt-4 text-[28px]">{t.startTitle}</p>
            <p className="mt-2 max-w-sm text-muted-foreground">{t.startBody}</p>
            <button type="button" onClick={() => navigate('/cadeiras')} className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]">
              <Plus className="h-4 w-4" />{t.startAction}
            </button>
          </section>
        ) : (
          <>
            {/* ── Três números ───────────────────────────────────────────── */}
            <section className="bento px-7 py-6 lg:col-span-4">
              <Label to="/trabalhos" action={t.seeAll}>{t.exam}</Label>
              {exam ? (
                <>
                  <p className="flex items-baseline gap-2">
                    <span className="serif text-[64px] font-medium leading-none tabular-nums">{exam.days === 0 ? '0' : Math.round(examDays ?? 0)}</span>
                    <span className="text-[15px] text-muted-foreground">{exam.days === 0 ? t.today : t.days(exam.days)}</span>
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="h-9 w-1 rounded-full" style={{ background: colorOf(exam.item.subject_id) }} />
                    <div className="min-w-0">
                      <p className="ink truncate text-[15px] font-medium">{exam.item.title}</p>
                      <p className="truncate text-[13px] text-muted-foreground">
                        {labelOf(exam.item.subject_id)} · {format(exam.date, language === 'pt' ? "d 'de' MMM, HH:mm" : 'd MMM, HH:mm', { locale })}
                      </p>
                    </div>
                  </div>
                </>
              ) : <Quiet text={t.noExam} action={t.addExam} to="/trabalhos" />}
            </section>

            <section className="bento px-7 py-6 lg:col-span-4">
              <Label to="/notas" action={t.seeAll}>{t.average}</Label>
              {average !== null ? (
                <>
                  <p className="flex items-baseline gap-2">
                    <span className="serif text-[64px] font-medium leading-none tabular-nums">{num(averageShown ?? 0)}</span>
                    <span className="text-[15px] text-muted-foreground">{t.of20}</span>
                  </p>
                  <div className="mt-5 flex h-12 items-end gap-1.5" aria-hidden>
                    {perSubject.map(({ s, v }) => (
                      <div key={s.id} className="flex flex-1 flex-col items-center gap-1" title={`${s.name}: ${num(v)}`}>
                        <div className="w-full rounded-t-md" style={{ height: `${Math.max(8, (v / 20) * 34)}px`, background: subjectColor(s), opacity: 0.85 }} />
                        <span className="text-[10px] font-medium text-muted-foreground">{subjectShortName(s)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : <Quiet text={t.noGrades} action={t.addGrade} to="/notas" />}
            </section>

            <section className="bento px-7 py-6 lg:col-span-4">
              <Label>{t.attendance}</Label>
              {risks.length === 0 ? (
                <div className="flex items-center gap-3">
                  {records.length > 0 && <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/25 text-[hsl(var(--ink))]"><Check className="h-5 w-5" /></span>}
                  <p className="ink text-[17px] font-medium leading-snug">{records.length > 0 ? t.allGood : t.noRecords}</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {risks.slice(0, 3).map(({ subject, rate, level }) => (
                    <li key={subject.id}>
                      <Link to={`/cadeiras/${subject.slug}`} className="group block">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="ink truncate text-[15px] font-medium group-hover:underline">{subject.name}</span>
                          <span className="serif text-[22px] leading-none tabular-nums">{rate}%</span>
                        </div>
                        <div className="relative mt-2 h-1.5 rounded-full bg-secondary">
                          <div className={cn("h-full rounded-full", level === 'danger' ? "bg-destructive" : "bg-warning")} style={{ width: `${Math.min(rate, 100)}%` }} />
                          <span aria-hidden className="absolute -top-1 h-3.5 w-px bg-[hsl(var(--ink))]" style={{ left: `${subject.min_attendance_pct ?? 0}%` }} />
                        </div>
                        <p className={cn("mt-1.5 text-[12px] font-medium", level === 'danger' ? "text-destructive" : "text-warning")}>{level === 'danger' ? t.below : t.limit}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* ── Entregas e o dia ───────────────────────────────────────── */}
            <section className="bento px-7 py-6 lg:col-span-7">
              <Label to="/trabalhos" action={t.seeAll}>{t.toDeliver}</Label>
              {deadlines.length === 0 ? <Quiet text={t.noDue} action={t.addTask} to="/trabalhos" /> : (
                <ul className="-mx-3">
                  {deadlines.slice(0, 5).map(({ item, date, days, overdue }) => (
                    <li key={item.id} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-secondary/60">
                      <button
                        type="button"
                        aria-label={t.markDone(item.title)}
                        disabled={updateStatus.isPending}
                        onClick={() => complete(item)}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-muted-foreground/40 text-transparent transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="ink truncate text-[15px] font-medium">{item.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                          {labelOf(item.subject_id) && <><span className="h-2 w-2 rounded-full" style={{ background: colorOf(item.subject_id) }} />{labelOf(item.subject_id)}<span aria-hidden>·</span></>}
                          {format(date, language === 'pt' ? "EEE, d 'de' MMM" : 'EEE, d MMM', { locale })}
                        </p>
                      </div>
                      <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold", overdue ? "bg-destructive/10 text-destructive" : days <= 1 ? "bg-warning/15 text-warning" : "bg-secondary text-muted-foreground")}>
                        {t.rel(days)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bento px-7 py-6 lg:col-span-5">
              <Label to="/horario" action={t.schedule}>{t.day}</Label>
              {today.length === 0 ? <Quiet text={t.dayFree} /> : (
                <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
                  {today.map((occ) => {
                    const over = occ.end.getTime() <= now.getTime();
                    const live = !over && occ.start.getTime() <= now.getTime();
                    return (
                      <li key={`${occ.event.id}-${occ.start.getTime()}`} className={cn("relative flex gap-4 pl-6", over && "opacity-50")}>
                        <span className={cn("absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2 border-card", live && "ring-4 ring-primary/30")} style={{ background: colorOf(occ.event.subject_id) }} />
                        <span className="ink w-12 shrink-0 text-[14px] font-semibold tabular-nums">{format(occ.start, 'HH:mm')}</span>
                        <div className="min-w-0">
                          <p className={cn("ink truncate text-[15px] font-medium", over && "line-through decoration-1")}>{occ.event.title}</p>
                          <p className="text-[13px] text-muted-foreground">{format(occ.start, 'HH:mm')} – {format(occ.end, 'HH:mm')}{occ.event.location ? ` · ${occ.event.location}` : ''}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* ── Cadeiras ───────────────────────────────────────────────── */}
            <section className="lg:col-span-12">
              <Label to="/cadeiras" action={t.seeAll}>{t.subjects}</Label>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
                {subjects.map((s) => (
                  <li key={s.id}>
                    <Link to={`/cadeiras/${s.slug}`} className="tilt bento block overflow-hidden p-4 hover:shadow-xl" {...tilt}>
                      <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: subjectColor(s) }} />
                      <span className="serif block text-[26px] font-medium leading-none">{subjectShortName(s)}</span>
                      <span className="mt-3 block truncate text-[13px] font-medium text-foreground">{s.name}</span>
                      <span className="block truncate text-[12px] text-muted-foreground">{s.professor || '—'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Index;
