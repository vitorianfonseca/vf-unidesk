import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '@/components/editorial/PageHero';
import { Quiet, SectionLabel } from '@/components/editorial/Quiet';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/use-toast';
import { useSubjects } from '@/hooks/use-subjects';
import { useAcademicEvents } from '@/hooks/use-academic-events';
import {
  useAttendance,
  useSubjectAttendance,
  useCreateAttendance,
  useUpdateAttendance,
} from '@/hooks/use-attendance';
import type { AcademicEvent } from '@/services/academic-events.service';
import type { Attendance as AttendanceRecord, AttendanceStatus } from '@/services/attendance.service';
import type { Subject } from '@/types/subjects';
import { getTodaysClassEvents, calculateAllowedAbsences, getAttendanceLevel } from '@/lib/attendance-utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  CalendarIcon,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';

const STATUS_ORDER: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];

const STATUS_META: Record<
  AttendanceStatus,
  { icon: typeof CheckCircle2; labelPt: string; labelEn: string }
> = {
  present: { icon: CheckCircle2, labelPt: 'Presente', labelEn: 'Present' },
  absent: { icon: XCircle, labelPt: 'Falta', labelEn: 'Absent' },
  late: { icon: Clock, labelPt: 'Atraso', labelEn: 'Late' },
  excused: { icon: FileCheck, labelPt: 'Justificada', labelEn: 'Excused' },
};

function isUniqueViolationError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  if (!('code' in error)) return false;
  return error.code === '23505';
}

function todayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

interface StatusButtonsProps {
  language: string;
  currentStatus: AttendanceStatus | null;
  disabled?: boolean;
  onSelect: (status: AttendanceStatus) => void;
}

function StatusButtons({ language, currentStatus, disabled, onSelect }: StatusButtonsProps) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group">
      {STATUS_ORDER.map((status) => {
        const meta = STATUS_META[status];
        const Icon = meta.icon;
        const isActive = currentStatus === status;
        return (
          <button
            key={status}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onSelect(status)}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-all duration-300 disabled:opacity-50',
              isActive
                ? 'border-primary bg-primary text-[hsl(var(--ink))]'
                : 'border-[hsl(var(--ink)/0.2)] text-muted-foreground hover:border-[hsl(var(--ink))] hover:text-[hsl(var(--ink))]',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {language === 'pt' ? meta.labelPt : meta.labelEn}
          </button>
        );
      })}
    </div>
  );
}

interface TodayClassCardProps {
  event: AcademicEvent;
  subject: Subject | undefined;
  existingRecord: AttendanceRecord | undefined;
  language: string;
  onSetStatus: (status: AttendanceStatus) => void;
  isSaving: boolean;
}

function TodayClassCard({ event, subject, existingRecord, language, onSetStatus, isSaving }: TodayClassCardProps) {
  const start = parseISO(event.start_time);
  const end = parseISO(event.end_time);

  return (
    <li className="flex flex-col gap-4 border-b hair py-5 lg:flex-row lg:items-center lg:gap-8">
      <span className="t-num w-[120px] shrink-0 text-[44px]">{format(start, 'HH:mm')}</span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[19px] font-medium text-[hsl(var(--ink))]">{event.title}</h3>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          {subject ? `${subject.abbreviation || subject.name} · ` : ''}{language === 'pt' ? 'até às' : 'until'} {format(end, 'HH:mm')}
        </p>
      </div>

      {event.subject_id ? (
        <StatusButtons
          language={language}
          currentStatus={existingRecord?.status ?? null}
          disabled={isSaving}
          onSelect={onSetStatus}
        />
      ) : (
        <p className="flex max-w-sm items-start gap-2 text-[13px] text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {language === 'pt'
              ? 'Esta aula ainda não está associada a uma cadeira. Associa-a no Horário para poderes registar presença.'
              : "This class isn't linked to a subject yet. Link it in Schedule so you can record attendance."}
          </span>
        </p>
      )}
    </li>
  );
}

interface SubjectAttendanceSummaryProps {
  subject: Subject;
  language: string;
}

function SubjectAttendanceSummary({ subject, language }: SubjectAttendanceSummaryProps) {
  const { stats, isLoading } = useSubjectAttendance(subject.id);
  const minPct = subject.min_attendance_pct ?? 75;
  const pt = language === 'pt';
  const short = subject.abbreviation || subject.name.slice(0, 3);

  const empty = isLoading || stats.total === 0;
  const percentage = empty ? 0 : stats.attendanceRate;
  const level = empty ? 'ok' : getAttendanceLevel(percentage, minPct);
  const canMiss = empty ? 0 : calculateAllowedAbsences(stats, minPct);

  return (
    <li className="grid grid-cols-[72px_minmax(0,1fr)_96px] items-center gap-x-5 gap-y-1 border-b hair py-4 sm:grid-cols-[110px_minmax(0,1fr)_120px]">
      <span className={cn('t-thin text-[30px] sm:text-[38px]', empty && 'opacity-35')}>{short}</span>
      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium text-[hsl(var(--ink))]">{subject.name}</p>
        <span className="relative mt-3 block h-px bg-[hsl(var(--ink)/0.18)]">
          {/* O mínimo exigido fica marcado na régua. */}
          <i aria-hidden className="absolute top-[-5px] h-[11px] w-px bg-[hsl(var(--ink)/0.45)]" style={{ left: `${minPct}%` }} />
          {!empty && (
            <i
              aria-hidden
              className={cn('bar-grow absolute left-0 top-[-2px] block h-[5px]', level === 'danger' ? 'bg-[hsl(var(--ink))]' : 'bg-primary')}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          )}
        </span>
        <p className="mt-2.5 text-[13px] text-muted-foreground">
          {isLoading
            ? (pt ? 'A carregar…' : 'Loading…')
            : stats.total === 0
              ? (pt ? `Ainda sem registos. Mínimo exigido: ${minPct}%.` : `No records yet. Minimum required: ${minPct}%.`)
              : (
                <>
                  {stats.present + stats.late} {pt ? 'de' : 'of'} {stats.total} {pt ? 'aulas' : 'classes'} · {pt ? 'mínimo' : 'minimum'} {minPct}% ·{' '}
                  <span className={cn(level !== 'ok' && 'font-medium text-[hsl(var(--ink))]')}>
                    {level === 'danger'
                      ? (pt ? 'abaixo do mínimo' : 'below the minimum')
                      : canMiss > 0
                        ? (pt ? `podes faltar ${canMiss} ${canMiss === 1 ? 'vez' : 'vezes'}` : `you can miss ${canMiss} more`)
                        : (pt ? 'não podes faltar mais' : "you can't miss any more")}
                  </span>
                </>
              )}
        </p>
      </div>
      <span className="text-right">
        {empty ? <span className="t-num text-[34px] opacity-35">—</span> : (
          <>
            <span className="t-num text-[34px] sm:text-[42px]">{percentage}</span>
            <span className="t-thin ml-0.5 text-[18px]">%</span>
          </>
        )}
      </span>
    </li>
  );
}

interface ManualAttendanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: Subject[];
  language: string;
  onSubmit: (data: { subjectId: string; date: string; status: AttendanceStatus }) => Promise<void>;
}

function ManualAttendanceDialog({ open, onOpenChange, subjects, language, onSubmit }: ManualAttendanceDialogProps) {
  const [subjectId, setSubjectId] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setSubjectId('');
    setDate(new Date());
    setStatus('present');
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm();
    onOpenChange(next);
  };

  const handleSave = async () => {
    if (!subjectId) return;
    setIsSaving(true);
    try {
      await onSubmit({ subjectId, date: format(date, 'yyyy-MM-dd'), status });
      resetForm();
      onOpenChange(false);
    } catch {
      // onSubmit already surfaced the error via toast; keep the dialog open for correction.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{language === 'pt' ? 'Registar presença' : 'Record attendance'}</DialogTitle>
          <DialogDescription>
            {language === 'pt'
              ? 'Regista a tua presença numa cadeira, mesmo sem horário importado.'
              : 'Record your attendance for a subject, even without an imported schedule.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger>
                <SelectValue placeholder={language === 'pt' ? 'Escolhe uma cadeira' : 'Choose a subject'} />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.abbreviation ? `${s.abbreviation} - ${s.name}` : s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{language === 'pt' ? 'Data' : 'Date'}</Label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                  {format(date, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarUI
                  mode="single"
                  selected={date}
                  onSelect={(d) => {
                    if (d) {
                      setDate(d);
                      setDatePickerOpen(false);
                    }
                  }}
                  locale={language === 'pt' ? pt : enUS}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>{language === 'pt' ? 'Estado' : 'Status'}</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as AttendanceStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_ORDER.map((s) => (
                  <SelectItem key={s} value={s}>
                    {language === 'pt' ? STATUS_META[s].labelPt : STATUS_META[s].labelEn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSave} disabled={!subjectId || isSaving} className="w-full">
            {isSaving
              ? language === 'pt'
                ? 'A guardar...'
                : 'Saving...'
              : language === 'pt'
                ? 'Registar presença'
                : 'Record attendance'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Attendance() {
  const { language } = useLanguage();
  const { toast } = useToast();

  const { subjects = [], isLoading: subjectsLoading } = useSubjects();
  const { events = [], isLoading: eventsLoading } = useAcademicEvents();
  const { records, isLoading: recordsLoading } = useAttendance();
  const createAttendance = useCreateAttendance();
  const updateAttendance = useUpdateAttendance();

  const [isManualDialogOpen, setIsManualDialogOpen] = useState(false);

  const subjectsMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const todaysClasses = useMemo(() => getTodaysClassEvents(events), [events]);
  const today = todayDateString();

  const isSavingAttendance = createAttendance.isPending || updateAttendance.isPending;

  const handleSetTodayStatus = async (event: AcademicEvent, status: AttendanceStatus) => {
    if (!event.subject_id) return;
    const existing = records.find((r) => r.subject_id === event.subject_id && r.date === today);
    try {
      if (existing) {
        await updateAttendance.mutateAsync({ id: existing.id, updates: { status } });
      } else {
        await createAttendance.mutateAsync({ subject_id: event.subject_id, date: today, status, notes: null });
      }
      toast({
        title: language === 'pt' ? 'Presença registada' : 'Attendance recorded',
      });
    } catch (error) {
      if (isUniqueViolationError(error)) {
        toast({
          title: language === 'pt' ? 'Registo duplicado' : 'Duplicate record',
          description:
            language === 'pt'
              ? 'Já existe registo para esta cadeira neste dia.'
              : 'A record already exists for this subject on this day.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: language === 'pt' ? 'Erro' : 'Error',
          description: language === 'pt' ? 'Não foi possível guardar a presença.' : 'Could not save attendance.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleManualSubmit = async (data: { subjectId: string; date: string; status: AttendanceStatus }) => {
    try {
      await createAttendance.mutateAsync({
        subject_id: data.subjectId,
        date: data.date,
        status: data.status,
        notes: null,
      });
      toast({
        title: language === 'pt' ? 'Presença registada' : 'Attendance recorded',
      });
    } catch (error) {
      if (isUniqueViolationError(error)) {
        toast({
          title: language === 'pt' ? 'Registo duplicado' : 'Duplicate record',
          description:
            language === 'pt'
              ? 'Já existe registo para esta cadeira neste dia.'
              : 'A record already exists for this subject on this day.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: language === 'pt' ? 'Erro' : 'Error',
          description: language === 'pt' ? 'Não foi possível guardar a presença.' : 'Could not save attendance.',
          variant: 'destructive',
        });
      }
      throw error;
    }
  };

  if (subjectsLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">{language === 'pt' ? 'A carregar...' : 'Loading...'}</p>
        </div>
      </DashboardLayout>
    );
  }

  const pt = language === 'pt';
  const hero = (action?: boolean) => (
    <PageHero
      heavy={pt ? 'As tuas' : 'Your'}
      thin={pt ? 'Presenças' : 'Attendance'}
      script={pt ? 'faltas' : 'absences'}
      meta={pt ? 'Quantas aulas já foste e quantas ainda podes faltar, cadeira a cadeira.' : 'How many classes you attended and how many you can still miss, subject by subject.'}
      actions={action ? (
        <Button size="sm" onClick={() => setIsManualDialogOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          {pt ? 'Registar presença' : 'Record attendance'}
        </Button>
      ) : undefined}
    />
  );

  if (subjects.length === 0) {
    return (
      <DashboardLayout>
        {hero()}
        <Quiet
          className="border-t hair"
          title={pt ? 'Ainda sem cadeiras.' : 'No subjects yet.'}
          body={pt ? 'Adiciona as tuas cadeiras para começar a registar presenças.' : 'Add your subjects to start tracking attendance.'}
        >
          <Link to="/cadeiras" className="link-line text-[15px]"><Plus className="h-4 w-4" />{pt ? 'Adicionar cadeiras' : 'Add subjects'}</Link>
        </Quiet>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {hero(true)}

      <section>
        <SectionLabel>{pt ? 'Aulas de hoje' : "Today's classes"}</SectionLabel>
        {eventsLoading || recordsLoading ? (
          <p className="py-8 text-sm text-muted-foreground">{pt ? 'A carregar…' : 'Loading…'}</p>
        ) : todaysClasses.length === 0 ? (
          <Quiet title={pt ? 'Hoje não tens aulas.' : 'No classes today.'} className="py-8" />
        ) : (
          <ul>
            {todaysClasses.map((event) => (
              <TodayClassCard
                key={event.id}
                event={event}
                subject={event.subject_id ? subjectsMap.get(event.subject_id) : undefined}
                existingRecord={records.find((r) => r.subject_id === event.subject_id && r.date === today)}
                language={language}
                isSaving={isSavingAttendance}
                onSetStatus={(status) => handleSetTodayStatus(event, status)}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <SectionLabel>{pt ? 'Por cadeira' : 'By subject'}</SectionLabel>
        {recordsLoading ? (
          <p className="py-8 text-sm text-muted-foreground">{pt ? 'A carregar…' : 'Loading…'}</p>
        ) : records.length === 0 ? (
          <Quiet
            title={pt ? 'Ainda sem presenças registadas.' : 'No attendance recorded yet.'}
            body={pt ? 'Regista a primeira e passas a ver a percentagem de cada cadeira e quantas faltas ainda tens.' : "Record the first one to see each subject's rate and how many absences you have left."}
          >
            <button type="button" className="link-line text-[15px]" onClick={() => setIsManualDialogOpen(true)}><Plus className="h-4 w-4" />{pt ? 'Registar presença' : 'Record attendance'}</button>
          </Quiet>
        ) : (
          <ul>
            {subjects.map((subject) => (
              <SubjectAttendanceSummary key={subject.id} subject={subject} language={language} />
            ))}
          </ul>
        )}
      </section>

      <ManualAttendanceDialog
        open={isManualDialogOpen}
        onOpenChange={setIsManualDialogOpen}
        subjects={subjects}
        language={language}
        onSubmit={handleManualSubmit}
      />
    </DashboardLayout>
  );
}
