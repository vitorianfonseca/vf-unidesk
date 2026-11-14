import { useMemo, useState } from 'react';
import { PageTitle } from '@/components/editorial/PageTitle';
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
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  ClipboardList,
  CalendarIcon,
  CalendarCheck,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';

const STATUS_ORDER: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];

const STATUS_META: Record<
  AttendanceStatus,
  { icon: typeof CheckCircle2; labelPt: string; labelEn: string; activeClass: string }
> = {
  present: { icon: CheckCircle2, labelPt: 'Presente', labelEn: 'Present', activeClass: 'bg-success text-success-foreground hover:bg-success/90' },
  absent: { icon: XCircle, labelPt: 'Falta', labelEn: 'Absent', activeClass: 'bg-destructive text-destructive-foreground hover:bg-destructive/90' },
  late: { icon: Clock, labelPt: 'Atraso', labelEn: 'Late', activeClass: 'bg-warning text-warning-foreground hover:bg-warning/90' },
  excused: { icon: FileCheck, labelPt: 'Justificada', labelEn: 'Excused', activeClass: 'bg-muted text-foreground hover:bg-muted/90' },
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
    <div className="flex flex-wrap gap-2">
      {STATUS_ORDER.map((status) => {
        const meta = STATUS_META[status];
        const Icon = meta.icon;
        const isActive = currentStatus === status;
        return (
          <Button
            key={status}
            type="button"
            size="sm"
            variant={isActive ? 'default' : 'outline'}
            disabled={disabled}
            className={cn(isActive && meta.activeClass)}
            onClick={() => onSelect(status)}
          >
            <Icon className="h-4 w-4 mr-1.5" />
            {language === 'pt' ? meta.labelPt : meta.labelEn}
          </Button>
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
  const timeLabel = `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`;

  return (
    <Card className="p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            {subject && <Badge variant="outline">{subject.abbreviation || subject.name}</Badge>}
            <h3 className="font-semibold">{event.title}</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{timeLabel}</p>
        </div>
      </div>

      {event.subject_id ? (
        <StatusButtons
          language={language}
          currentStatus={existingRecord?.status ?? null}
          disabled={isSaving}
          onSelect={onSetStatus}
        />
      ) : (
        <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-warning" />
          <span>
            {language === 'pt'
              ? 'Esta aula ainda não está associada a uma cadeira. Associa-a no Horário para poderes registar presença.'
              : "This class isn't linked to a subject yet. Link it in Schedule so you can record attendance."}
          </span>
        </div>
      )}
    </Card>
  );
}

interface SubjectAttendanceSummaryProps {
  subject: Subject;
  language: string;
}

function SubjectAttendanceSummary({ subject, language }: SubjectAttendanceSummaryProps) {
  const { stats, isLoading } = useSubjectAttendance(subject.id);
  const minPct = subject.min_attendance_pct ?? 75;

  if (isLoading) {
    return (
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">{language === 'pt' ? 'A carregar...' : 'Loading...'}</p>
      </Card>
    );
  }

  if (stats.total === 0) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-3 mb-1">
          <Badge variant="outline">{subject.abbreviation || subject.name}</Badge>
          <h3 className="font-semibold">{subject.name}</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          {language === 'pt' ? 'Ainda sem registos de presença para esta cadeira.' : 'No attendance records for this subject yet.'}
        </p>
      </Card>
    );
  }

  const percentage = stats.attendanceRate;
  const level = getAttendanceLevel(percentage, minPct);
  const canMiss = calculateAllowedAbsences(stats, minPct);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <Badge variant="outline">{subject.abbreviation || subject.name}</Badge>
          <h3 className="font-semibold">{subject.name}</h3>
        </div>
        <div className="flex items-center gap-2">
          {level === 'ok' && <CheckCircle2 className="h-5 w-5 text-success" />}
          {level === 'warning' && <Clock className="h-5 w-5 text-warning" />}
          {level === 'danger' && <XCircle className="h-5 w-5 text-destructive" />}
          <span
            className={cn(
              'text-2xl font-bold',
              level === 'ok' && 'text-success',
              level === 'warning' && 'text-warning',
              level === 'danger' && 'text-destructive',
            )}
          >
            {percentage}%
          </span>
        </div>
      </div>
      <Progress
        value={Math.min(percentage, 100)}
        className={cn(
          'h-2',
          level === 'ok' && '[&>div]:bg-success',
          level === 'warning' && '[&>div]:bg-warning',
          level === 'danger' && '[&>div]:bg-destructive',
        )}
      />
      <div className="flex justify-between mt-2 text-sm text-muted-foreground">
        <span>
          {stats.present + stats.late}/{stats.total} {language === 'pt' ? 'aulas' : 'classes'}
        </span>
        <span>
          {canMiss > 0
            ? `${language === 'pt' ? 'Podes faltar' : 'Can miss'} ${canMiss}x`
            : language === 'pt'
              ? 'Não podes faltar mais'
              : "Can't miss more"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground/70 mt-1">
        {language === 'pt' ? `Mínimo exigido: ${minPct}%` : `Minimum required: ${minPct}%`}
      </p>
    </Card>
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

  if (subjects.length === 0) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <PageTitle size="md" heavy={language === 'pt' ? 'As tuas' : 'Your'} thin={language === 'pt' ? 'Presenças' : 'Attendance'} script={language === 'pt' ? 'faltas' : 'absences'} className="mb-3" />
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Controlo de assiduidade por cadeira' : 'Attendance tracking by subject'}
            </p>
          </div>
          <Card className="p-12 text-center">
            <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/50 mb-6" />
            <h2 className="text-xl font-semibold mb-2">
              {language === 'pt' ? 'Sem cadeiras' : 'No subjects'}
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              {language === 'pt'
                ? 'Adiciona as tuas cadeiras para começar a registar presenças.'
                : 'Add your subjects to start tracking attendance.'}
            </p>
            <Button size="lg" variant="outline" onClick={() => (window.location.href = '/cadeiras')}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Cadeiras' : 'Add Subjects'}
            </Button>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <PageTitle size="md" heavy={language === 'pt' ? 'As tuas' : 'Your'} thin={language === 'pt' ? 'Presenças' : 'Attendance'} script={language === 'pt' ? 'faltas' : 'absences'} className="mb-3" />
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Controlo de assiduidade por cadeira' : 'Attendance tracking by subject'}
            </p>
          </div>
          <Button onClick={() => setIsManualDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Registar presença' : 'Record attendance'}
          </Button>
        </div>

        {/* (a) Today's classes */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{language === 'pt' ? 'Aulas de hoje' : "Today's classes"}</h2>
          {eventsLoading || recordsLoading ? (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">{language === 'pt' ? 'A carregar...' : 'Loading...'}</p>
            </Card>
          ) : todaysClasses.length === 0 ? (
            <Card className="p-6 text-center">
              <CalendarCheck className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                {language === 'pt' ? 'Não tens aulas marcadas para hoje.' : "You don't have classes scheduled for today."}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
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
            </div>
          )}
        </div>

        {/* (c) Summary per subject */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{language === 'pt' ? 'Resumo por cadeira' : 'Summary by subject'}</h2>
          {recordsLoading ? (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">{language === 'pt' ? 'A carregar...' : 'Loading...'}</p>
            </Card>
          ) : records.length === 0 ? (
            <Card className="p-12 text-center">
              <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/50 mb-6" />
              <h3 className="text-xl font-semibold mb-2">
                {language === 'pt' ? 'Sem registos de presenças' : 'No attendance records'}
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-6">
                {language === 'pt'
                  ? 'Ainda não há presenças registadas. Regista a tua primeira presença para veres as tuas estatísticas.'
                  : "You haven't recorded any attendance yet. Record your first one to see your stats."}
              </p>
              <Button size="lg" variant="outline" onClick={() => setIsManualDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Registar presença' : 'Record attendance'}
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {subjects.map((subject) => (
                <SubjectAttendanceSummary key={subject.id} subject={subject} language={language} />
              ))}
            </div>
          )}
        </div>
      </div>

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
