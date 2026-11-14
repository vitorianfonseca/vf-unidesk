import { Figures } from "@/components/editorial/Figures";
import { Quiet, SectionLabel } from "@/components/editorial/Quiet";
import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, FileCheck, Plus, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { pt as ptLocale, enUS } from 'date-fns/locale';
import { useLanguage } from '@/hooks/useLanguage';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useSubjectAttendance, useCreateAttendance, useDeleteAttendance } from '@/hooks/use-attendance';
import type { AttendanceStatus } from '@/services/attendance.service';
import { calculateAllowedAbsences, getAttendanceLevel } from '@/lib/attendance-utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import './modern-notes.css';

interface SubjectAttendanceTabProps {
  subjectId: string;
  minAttendancePct: number;
}

const STATUS_ORDER: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];

const STATUS_META: Record<AttendanceStatus, { icon: typeof CheckCircle2; labelPt: string; labelEn: string; activeClass: string }> = {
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

export function SubjectAttendanceTab({ subjectId, minAttendancePct }: SubjectAttendanceTabProps) {
  const { language } = useLanguage();
  const pt = language === 'pt';
  const locale = pt ? ptLocale : enUS;

  const { records, stats, isLoading } = useSubjectAttendance(subjectId);
  const createAttendance = useCreateAttendance();
  const deleteAttendance = useDeleteAttendance();
  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [date, setDate] = useState(todayDateString());
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [isSaving, setIsSaving] = useState(false);

  const minPct = minAttendancePct ?? 75;
  const level = getAttendanceLevel(stats.attendanceRate, minPct);
  const canMiss = calculateAllowedAbsences(stats, minPct);

  const openNewRecord = () => { setDate(todayDateString()); setStatus('present'); setDialogOpen(true); };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await createAttendance.mutateAsync({ subject_id: subjectId, date, status, notes: null });
      toast.success(pt ? 'Presença registada' : 'Attendance recorded');
      setDialogOpen(false);
    } catch (error) {
      if (isUniqueViolationError(error)) {
        toast.error(pt ? 'Já existe um registo para este dia' : 'A record already exists for this day');
      } else {
        toast.error(pt ? 'Não foi possível guardar a presença' : 'Could not save attendance');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: pt ? 'Eliminar registo' : 'Delete record',
      description: pt ? 'Esta ação não pode ser revertida.' : 'This action cannot be undone.',
      confirmLabel: pt ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteAttendance.mutateAsync(id);
      toast.success(pt ? 'Registo eliminado' : 'Record deleted');
    } catch {
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex h-11 shrink-0 items-center justify-end border-b hair px-5 md:px-8">
        <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={openNewRecord}>
          <Plus className="h-3.5 w-3.5" />
          {pt ? 'Registar presença' : 'Record attendance'}
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="page-in mx-auto w-full max-w-[1100px] px-6 pb-16 pt-10 md:px-12">
        {isLoading ? null : stats.total === 0 ? (
          <Quiet
            title={pt ? 'Ainda sem presenças.' : 'No attendance yet.'}
            body={pt ? 'Regista a primeira presença nesta cadeira e passas a ver a percentagem e quantas faltas ainda tens.' : 'Record your first attendance for this subject to see your rate and how many absences you have left.'}
          >
            <button type="button" className="link-line text-[15px]" onClick={openNewRecord}><Plus className="h-4 w-4" />{pt ? 'Registar presença' : 'Record attendance'}</button>
          </Quiet>
        ) : (
          <>
            <Figures
              className="md:!grid-cols-3"
              items={[
                {
                  label: pt ? 'Assiduidade' : 'Attendance',
                  value: stats.attendanceRate,
                  unit: '%',
                  note: level === 'danger' ? (pt ? `Abaixo do mínimo de ${minPct}%` : `Below the ${minPct}% minimum`) : (pt ? `Mínimo exigido: ${minPct}%` : `Minimum required: ${minPct}%`),
                },
                { label: pt ? 'Aulas a que foste' : 'Classes attended', value: stats.present + stats.late, unit: `/ ${stats.total}` },
                { label: pt ? 'Ainda podes faltar' : 'Absences left', value: Math.max(canMiss, 0), unit: pt ? (canMiss === 1 ? 'vez' : 'vezes') : (canMiss === 1 ? 'time' : 'times') },
              ]}
            />

            <div className="relative mt-10 h-px bg-[hsl(var(--ink)/0.18)]" aria-hidden>
              <i className="absolute top-[-6px] h-[13px] w-px bg-[hsl(var(--ink)/0.45)]" style={{ left: `${minPct}%` }} />
              <i className={cn('bar-grow absolute left-0 top-[-2px] block h-[5px]', level === 'danger' ? 'bg-[hsl(var(--ink))]' : 'bg-primary')} style={{ width: `${Math.min(stats.attendanceRate, 100)}%` }} />
            </div>

            <section className="mt-12">
              <SectionLabel>{pt ? 'Registos' : 'Records'}</SectionLabel>
              <ul>
                {records.map(record => {
                  const meta = STATUS_META[record.status];
                  const went = record.status === 'present' || record.status === 'late';
                  return (
                    <li key={record.id} className="group flex items-center gap-5 border-b hair py-3.5 transition-[padding] duration-300 ease-out hover:pl-3">
                      <span aria-hidden className={cn('h-2 w-2 shrink-0 rounded-full', went ? 'bg-primary' : 'border border-[hsl(var(--ink)/0.5)]')} />
                      <span className="flex-1 text-[16px] text-[hsl(var(--ink))]">{format(parseISO(record.date), 'PPP', { locale })}</span>
                      <span className={cn('text-[14px]', went ? 'text-muted-foreground' : 'font-medium text-[hsl(var(--ink))]')}>{pt ? meta.labelPt : meta.labelEn}</span>
                      <Button
                        variant="ghost" size="sm"
                        aria-label={pt ? 'Eliminar registo' : 'Delete record'}
                        className="h-8 w-8 shrink-0 p-0 text-muted-foreground opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
                        onClick={() => handleDelete(record.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}
        </div>
      </div>

      {confirmDialogJsx}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pt ? 'Registar presença' : 'Record attendance'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>{pt ? 'Data' : 'Date'}</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{pt ? 'Estado' : 'Status'}</Label>
              <div className="flex flex-wrap gap-2">
                {STATUS_ORDER.map(s => {
                  const meta = STATUS_META[s];
                  const Icon = meta.icon;
                  const isActive = status === s;
                  return (
                    <Button
                      key={s} type="button" size="sm"
                      variant={isActive ? 'default' : 'outline'}
                      className={cn(isActive && meta.activeClass)}
                      onClick={() => setStatus(s)}
                    >
                      <Icon className="h-4 w-4 mr-1.5" />
                      {pt ? meta.labelPt : meta.labelEn}
                    </Button>
                  );
                })}
              </div>
            </div>
            <Button onClick={handleSave} disabled={isSaving} className="w-full">
              {isSaving ? (pt ? 'A guardar...' : 'Saving...') : (pt ? 'Registar presença' : 'Record attendance')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
