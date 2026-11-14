import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format, formatDistanceStrict, isSameDay } from "date-fns";
import { enGB, pt as ptLocale } from "date-fns/locale";
import { ArrowUpRight, Check, MapPin, Plus } from "lucide-react";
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
import { Deck3D } from "@/components/motion/Deck3D";
import { SubjectFace } from "@/components/editorial/SubjectFace";
import { useLanguage } from "@/hooks/useLanguage";
import { useProfile } from "@/hooks/useProfile";
import { subjectShortName } from "@/lib/subject-color";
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
    <div className="mb-5 flex items-baseline justify-between gap-3 border-t hair pt-4">
      <h2 className="t-label">{children}</h2>
      {to && (
        <Link to={to} className="link-line text-[13px]">
          {action}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

function Quiet({ text, action, to }: { text: string; action?: string; to?: string }) {
  return (
    <div>
      <p className="t-thin text-[34px] normal-case">{text}</p>
      {action && to && (
        <Link to={to} className="link-line mt-4 text-[14px]">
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

  const ongoing = upcoming?.ongoing ?? false;
  const hour = now.getHours();
  const [heavy, thin] = language === 'pt'
    ? [hour < 6 || hour >= 20 ? 'Boa noite' : hour < 12 ? 'Bom dia' : 'Boa tarde', profile?.first_name || 'por aqui']
    : [hour < 6 || hour >= 20 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon', profile?.first_name || 'there'];
  const weekday = format(now, 'EEEE', { locale }).replace(/-feira$/, '').replace(/^./, (c) => c.toUpperCase());

  const deck = subjects.map((s, i) => {
    const avg = perSubject.find((x) => x.s.id === s.id)?.v ?? null;
    return {
      id: s.slug,
      label: s.name,
      face: <SubjectFace index={i} short={subjectShortName(s)} name={s.name} professor={s.professor} stats={avg !== null ? [{ label: t.average, value: num(avg) }] : []} />,
    };
  });

  // Começa no meio do baralho, para haver cartões dos dois lados.
  const activeCard = Math.min(card ?? Math.floor((deck.length - 1) / 2), Math.max(deck.length - 1, 0));

  return (
    <DashboardLayout>
      {/* ── Abertura: as três letras e o baralho das cadeiras ─────────────── */}
      <section className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="relative">
          <p className="t-label mb-5">{format(now, language === 'pt' ? "d 'de' MMMM 'de' yyyy" : 'd MMMM yyyy', { locale })}</p>
          <h1 className="relative z-[1]">
            <span className="rise block"><span className="t-heavy block text-[clamp(56px,9.4vw,150px)]">{heavy}</span></span>
            <span className="rise block" data-d="1"><span className="t-thin block text-[clamp(56px,9.4vw,150px)]">{thin}</span></span>
          </h1>
          <span aria-hidden className="t-script draw absolute bottom-[14%] left-[30%] z-[2] whitespace-nowrap text-[clamp(90px,13vw,210px)]" style={{ rotate: '-7deg' }}>
            {weekday}
          </span>
          <p className="relative z-[3] mt-10 max-w-sm text-[17px] leading-relaxed text-[hsl(var(--ink))]">
            {today.length === 0 ? t.noClasses : t.classesToday(today.length)}{' '}
            {deadlines.length === 0 ? t.nothingDue : `${today.length > 0 ? `${t.and} ` : ''}${t.due(deadlines.length)}.`}
          </p>
        </div>

        {subjects.length > 0 ? (
          <div className="relative hidden lg:block">
            <Deck3D items={deck} active={activeCard} onActiveChange={setCard} onOpen={(slug) => navigate(`/cadeiras/${slug}`)} cardWidth={270} cardHeight={350} ariaLabel={t.subjects} />
            <p className="t-label mt-2 text-center">
              <span className="t-num mr-2 text-[15px]">{activeCard + 1} / {deck.length}</span>
              {language === 'pt' ? 'Escolhe uma cadeira' : 'Pick a course'}
            </p>
          </div>
        ) : (
          <div className="border-t hair pt-6">
            <p className="t-thin text-[40px] normal-case">{t.startTitle}</p>
            <p className="mt-3 max-w-sm text-muted-foreground">{t.startBody}</p>
            <button type="button" onClick={() => navigate('/cadeiras')} className="link-line mt-5 text-[15px]"><Plus className="h-4 w-4" />{t.startAction}</button>
          </div>
        )}
      </section>

      {subjects.length > 0 && (
        <>
          {/* ── Três números, separados só por linhas ──────────────────────── */}
          <section className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-3">
            <div>
              <Label to="/horario" action={t.schedule}>{ongoing ? t.now : t.next}</Label>
              {upcoming ? (
                <>
                  <p className="t-num text-[clamp(64px,7vw,104px)]">{format(upcoming.start, 'HH:mm')}</p>
                  <p className="mt-4 text-[17px] font-medium leading-snug text-[hsl(var(--ink))]">{upcoming.event.title}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 text-[14px] text-muted-foreground">
                    {upcoming.event.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{upcoming.event.location}</span>}
                    <span>
                      {ongoing ? `${t.until} ${format(upcoming.end, 'HH:mm')}` : isSameDay(upcoming.start, now) ? formatDistanceStrict(upcoming.start, now, { addSuffix: true, locale }) : format(upcoming.start, 'EEEE', { locale })}
                    </span>
                  </p>
                </>
              ) : <Quiet text={t.freeTitle} />}
            </div>

            <div>
              <Label to="/trabalhos" action={t.seeAll}>{t.exam}</Label>
              {exam ? (
                <>
                  <p className="flex items-baseline gap-3">
                    <span className="t-num text-[clamp(64px,7vw,104px)]">{exam.days === 0 ? '0' : Math.round(examDays ?? 0)}</span>
                    <span className="t-thin text-[28px] normal-case">{exam.days === 0 ? t.today : t.days(exam.days)}</span>
                  </p>
                  <p className="mt-4 text-[17px] font-medium leading-snug text-[hsl(var(--ink))]">{exam.item.title}</p>
                  <p className="mt-1.5 text-[14px] text-muted-foreground">{labelOf(exam.item.subject_id)} · {format(exam.date, language === 'pt' ? "d 'de' MMM, HH:mm" : 'd MMM, HH:mm', { locale })}</p>
                </>
              ) : <Quiet text={t.noExam} action={t.addExam} to="/trabalhos" />}
            </div>

            <div>
              <Label to="/notas" action={t.seeAll}>{t.average}</Label>
              {average !== null ? (
                <>
                  <p className="flex items-baseline gap-3">
                    <span className="t-num text-[clamp(64px,7vw,104px)]">{num(averageShown ?? 0)}</span>
                    <span className="t-thin text-[28px] normal-case">{t.of20}</span>
                  </p>
                  <p className="mt-4 text-[14px] text-muted-foreground">
                    {risks.length === 0
                      ? (records.length > 0 ? `${t.attendance}: ${t.allGood.toLowerCase()}.` : '')
                      : risks.slice(0, 2).map((r) => `${subjectShortName(r.subject)} ${r.rate}% (${r.level === 'danger' ? t.below : t.limit})`).join(' · ')}
                  </p>
                </>
              ) : <Quiet text={t.noGrades} action={t.addGrade} to="/notas" />}
            </div>
          </section>

          {/* ── Listas: entregas numeradas e o dia ─────────────────────────── */}
          <section className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div>
              <Label to="/trabalhos" action={t.seeAll}>{t.toDeliver}</Label>
              {deadlines.length === 0 ? <Quiet text={t.noDue} action={t.addTask} to="/trabalhos" /> : (
                <ol>
                  {deadlines.slice(0, 6).map(({ item, date, days, overdue }, i) => (
                    <li key={item.id} className="group flex items-center gap-5 border-b hair py-4 transition-[padding] duration-300 ease-out hover:pl-3">
                      <span className="t-num w-8 shrink-0 text-[20px] !text-primary">{String(i + 1).padStart(2, '0')}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[17px] font-medium text-[hsl(var(--ink))]">{item.title}</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">
                          {labelOf(item.subject_id) ? `${labelOf(item.subject_id)} · ` : ''}{format(date, language === 'pt' ? "EEEE, d 'de' MMM" : 'EEEE, d MMM', { locale })}
                        </p>
                      </div>
                      <span className={cn("shrink-0 text-[14px] font-medium", overdue ? "text-destructive" : days <= 1 ? "text-[hsl(var(--ink))]" : "text-muted-foreground")}>{t.rel(days)}</span>
                      <button
                        type="button"
                        aria-label={t.markDone(item.title)}
                        disabled={updateStatus.isPending}
                        onClick={() => complete(item)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--ink)/0.3)] text-transparent transition-all duration-300 hover:scale-110 hover:border-primary hover:bg-primary hover:text-[hsl(var(--ink))]"
                      >
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div>
              <Label to="/horario" action={t.schedule}>{t.day}</Label>
              {today.length === 0 ? <Quiet text={t.dayFree} /> : (
                <ol>
                  {today.map((occ) => {
                    const over = occ.end.getTime() <= now.getTime();
                    const live = !over && occ.start.getTime() <= now.getTime();
                    return (
                      <li key={`${occ.event.id}-${occ.start.getTime()}`} className={cn("flex items-baseline gap-5 border-b hair py-4", over && "opacity-45")}>
                        <span className="t-num w-[74px] shrink-0 text-[28px]">{format(occ.start, 'HH:mm')}</span>
                        <div className="min-w-0 flex-1">
                          <p className={cn("truncate text-[17px] font-medium text-[hsl(var(--ink))]", over && "line-through decoration-1")}>{occ.event.title}</p>
                          <p className="mt-0.5 text-[13px] text-muted-foreground">{t.until} {format(occ.end, 'HH:mm')}{occ.event.location ? ` · ${occ.event.location}` : ''}</p>
                        </div>
                        {live && <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-primary" aria-label={t.now} />}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
};

export default Index;
