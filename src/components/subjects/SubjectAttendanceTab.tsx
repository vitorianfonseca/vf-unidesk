import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, FileCheck, Plus, ClipboardList, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { pt as ptLocale, enUS } from 'date-fns/locale';
import { useLanguage } from '@/hooks/useLanguage';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useSubjectAttendance, useCreateAttendance, useDeleteAttendance } from '@/hooks/use-attendance';
import type { AttendanceStatus } from '@/services/attendance.service';
import { calculateAllowedAbsences, getAttendanceLevel } from '@/lib/attendance-utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
      <div className="h-11 shrink-0 border-b border-border/40 bg-card flex items-center justify-end px-4">
        <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={openNewRecord}>
          <Plus className="h-3.5 w-3.5" />
          {pt ? 'Registar presença' : 'Record attendance'}
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {isLoading ? null : stats.total === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center max-w-sm mx-auto modern-empty-state">
            <div className="modern-empty-editor-icon mb-5">
              <div className="w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto modern-empty-icon">
                <ClipboardList className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">{pt ? 'Sem registos de presença' : 'No attendance records'}</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {pt ? 'Regista a tua primeira presença nesta cadeira para veres as tuas estatísticas.' : "Record your first attendance for this subject to see your stats."}
            </p>
            <Button onClick={openNewRecord} className="modern-create-btn">
              <Plus className="h-4 w-4 mr-2" /> {pt ? 'Registar presença' : 'Record attendance'}
            </Button>
          </div>
        ) : (
          <>
            <div className="p-5 rounded-xl border border-border bg-card mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-muted-foreground">{pt ? 'Taxa de assiduidade' : 'Attendance rate'}</p>
                <div className="flex items-center gap-2">
                  {level === 'ok' && <CheckCircle2 className="h-5 w-5 text-success" />}
                  {level === 'warning' && <Clock className="h-5 w-5 text-warning" />}
                  {level === 'danger' && <XCircle className="h-5 w-5 text-destructive" />}
                  <span className={cn('text-2xl font-bold', level === 'ok' && 'text-success', level === 'warning' && 'text-warning', level === 'danger' && 'text-destructive')}>
                    {stats.attendanceRate}%
                  </span>
                </div>
              </div>
              <Progress
                value={Math.min(stats.attendanceRate, 100)}
                className={cn('h-2', level === 'ok' && '[&>div]:bg-success', level === 'warning' && '[&>div]:bg-warning', level === 'danger' && '[&>div]:bg-destructive')}
              />
              <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                <span>{stats.present + stats.late}/{stats.total} {pt ? 'aulas' : 'classes'}</span>
                <span>
                  {canMiss > 0
                    ? `${pt ? 'Podes faltar' : 'Can miss'} ${canMiss}x`
                    : (pt ? 'Não podes faltar mais' : "Can't miss more")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {pt ? `Mínimo exigido: ${minPct}%` : `Minimum required: ${minPct}%`}
              </p>
            </div>

            <div className="space-y-1.5">
              {records.map(record => {
                const meta = STATUS_META[record.status];
                const Icon = meta.icon;
                return (
                  <div key={record.id} className="group flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border/50 bg-card hover:bg-secondary/20 transition-colors">
                    <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-sm flex-1">{format(parseISO(record.date), 'PPP', { locale })}</span>
                    <Badge variant="outline" className="text-[11px]">{pt ? meta.labelPt : meta.labelEn}</Badge>
                    <Button
                      variant="ghost" size="sm"
                      className="h-7 w-7 p-0 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100 transition-opacity shrink-0"
                      onClick={() => handleDelete(record.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </>
        )}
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
