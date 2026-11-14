import { useState } from 'react';
import {
  GraduationCap, FileText, Plus, Clock, CheckCircle2,
  Trash2, Pencil, Calendar as CalendarIcon, MoreHorizontal, MapPin,
} from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { pt as ptLocale, enUS } from 'date-fns/locale';
import { useLanguage } from '@/hooks/useLanguage';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useSubjectExams, useCreateExam, useUpdateExam, useDeleteExam, useMarkExamCompleted } from '@/hooks/use-exams';
import { useSubjectAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment, useUpdateAssignmentStatus } from '@/hooks/use-assignments';
import type { Exam, Assignment, AssignmentStatus, Priority } from '@/types/subjects';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import './modern-notes.css';

interface SubjectExamsTabProps {
  subjectId: string;
}

type ExamFormState = {
  title: string;
  date: string;
  time: string;
  room: string;
  type: 'normal' | 'resit' | 'special';
  duration: string;
  notes: string;
};

const emptyExamForm: ExamFormState = { title: '', date: '', time: '09:00', room: '', type: 'normal', duration: '120', notes: '' };

type AssignmentFormState = {
  title: string;
  description: string;
  due_date: string;
  priority: Priority;
};

const emptyAssignmentForm: AssignmentFormState = { title: '', description: '', due_date: '', priority: 'medium' };

function daysUntilColor(days: number) {
  if (days < 0) return 'hsl(var(--destructive))';
  if (days <= 3) return 'hsl(var(--destructive))';
  if (days <= 7) return 'hsl(var(--warning))';
  return 'hsl(var(--muted-foreground))';
}

function daysLabel(days: number, pt: boolean) {
  if (days < 0) return pt ? 'Em atraso' : 'Overdue';
  if (days === 0) return pt ? 'Hoje' : 'Today';
  if (days === 1) return pt ? 'Amanhã' : 'Tomorrow';
  return `${days}d`;
}

export function SubjectExamsTab({ subjectId }: SubjectExamsTabProps) {
  const { language } = useLanguage();
  const pt = language === 'pt';
  const locale = pt ? ptLocale : enUS;

  const { data: exams = [], isLoading: examsLoading } = useSubjectExams(subjectId);
  const { data: assignments = [], isLoading: assignmentsLoading } = useSubjectAssignments(subjectId);

  const createExamMutation = useCreateExam();
  const updateExamMutation = useUpdateExam();
  const deleteExamMutation = useDeleteExam();
  const markExamCompletedMutation = useMarkExamCompleted();

  const createAssignmentMutation = useCreateAssignment();
  const updateAssignmentMutation = useUpdateAssignment();
  const deleteAssignmentMutation = useDeleteAssignment();
  const updateAssignmentStatusMutation = useUpdateAssignmentStatus();

  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examForm, setExamForm] = useState<ExamFormState>(emptyExamForm);

  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentForm, setAssignmentForm] = useState<AssignmentFormState>(emptyAssignmentForm);

  const openNewExam = () => { setEditingExam(null); setExamForm(emptyExamForm); setExamDialogOpen(true); };
  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    const d = parseISO(exam.date);
    setExamForm({
      title: exam.title,
      date: format(d, 'yyyy-MM-dd'),
      time: format(d, 'HH:mm'),
      room: exam.room || '',
      type: (exam.type || 'normal') as 'normal' | 'resit' | 'special',
      duration: exam.duration ? String(exam.duration) : '120',
      notes: exam.notes || '',
    });
    setExamDialogOpen(true);
  };

  const saveExam = async () => {
    if (!examForm.title.trim() || !examForm.date) {
      toast.error(pt ? 'Preenche o título e a data' : 'Fill in the title and date');
      return;
    }
    const examDateTime = new Date(`${examForm.date}T${examForm.time || '09:00'}`);
    const payload = {
      title: examForm.title.trim(),
      subject_id: subjectId,
      date: examDateTime.toISOString(),
      room: examForm.room.trim() || null,
      type: examForm.type,
      notes: examForm.notes.trim() || null,
      duration: examForm.duration ? parseInt(examForm.duration, 10) : null,
      is_completed: editingExam?.is_completed ?? false,
    };
    try {
      if (editingExam) {
        await updateExamMutation.mutateAsync({ id: editingExam.id, updates: payload });
        toast.success(pt ? 'Exame atualizado' : 'Exam updated');
      } else {
        await createExamMutation.mutateAsync({ ...payload, grade: null, max_grade: null });
        toast.success(pt ? 'Exame adicionado' : 'Exam added');
      }
      setExamDialogOpen(false);
    } catch {
      toast.error(pt ? 'Erro ao guardar exame' : 'Error saving exam');
    }
  };

  const deleteExam = async (id: string) => {
    const ok = await confirm({
      title: pt ? 'Eliminar exame' : 'Delete exam',
      description: pt ? 'Esta ação não pode ser revertida.' : 'This action cannot be undone.',
      confirmLabel: pt ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteExamMutation.mutateAsync(id);
      toast.success(pt ? 'Exame removido' : 'Exam removed');
    } catch {
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  const markExamDone = async (id: string) => {
    try {
      await markExamCompletedMutation.mutateAsync({ id });
      toast.success(pt ? 'Exame concluído' : 'Exam completed');
    } catch {
      toast.error(pt ? 'Erro ao concluir exame' : 'Error completing exam');
    }
  };

  const openNewAssignment = () => { setEditingAssignment(null); setAssignmentForm(emptyAssignmentForm); setAssignmentDialogOpen(true); };
  const openEditAssignment = (a: Assignment) => {
    setEditingAssignment(a);
    setAssignmentForm({
      title: a.title,
      description: a.description || '',
      due_date: a.due_date ? format(parseISO(a.due_date), 'yyyy-MM-dd') : '',
      priority: a.priority,
    });
    setAssignmentDialogOpen(true);
  };

  const saveAssignment = async () => {
    if (!assignmentForm.title.trim()) {
      toast.error(pt ? 'Preenche o título' : 'Fill in the title');
      return;
    }
    const payload = {
      title: assignmentForm.title.trim(),
      subject_id: subjectId,
      description: assignmentForm.description.trim() || null,
      due_date: assignmentForm.due_date ? new Date(assignmentForm.due_date).toISOString() : null,
      priority: assignmentForm.priority,
      status: editingAssignment?.status ?? ('pending' as AssignmentStatus),
      grade: null,
      max_grade: null,
    };
    try {
      if (editingAssignment) {
        await updateAssignmentMutation.mutateAsync({ id: editingAssignment.id, updates: payload });
        toast.success(pt ? 'Trabalho atualizado' : 'Assignment updated');
      } else {
        await createAssignmentMutation.mutateAsync(payload);
        toast.success(pt ? 'Trabalho adicionado' : 'Assignment added');
      }
      setAssignmentDialogOpen(false);
    } catch {
      toast.error(pt ? 'Erro ao guardar trabalho' : 'Error saving assignment');
    }
  };

  const deleteAssignment = async (id: string) => {
    const ok = await confirm({
      title: pt ? 'Eliminar trabalho' : 'Delete assignment',
      description: pt ? 'Esta ação não pode ser revertida.' : 'This action cannot be undone.',
      confirmLabel: pt ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteAssignmentMutation.mutateAsync(id);
      toast.success(pt ? 'Trabalho removido' : 'Assignment removed');
    } catch {
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  const updateAssignmentStatus = async (id: string, status: AssignmentStatus) => {
    try {
      await updateAssignmentStatusMutation.mutateAsync({ id, status });
    } catch {
      toast.error(pt ? 'Erro ao atualizar estado' : 'Error updating status');
    }
  };

  type ListItem =
    | { kind: 'exam'; item: Exam; date: Date | null; done: boolean }
    | { kind: 'assignment'; item: Assignment; date: Date | null; done: boolean };

  const allItems: ListItem[] = [
    ...exams.map(e => ({ kind: 'exam' as const, item: e, date: parseISO(e.date), done: e.is_completed })),
    ...assignments.map(a => ({ kind: 'assignment' as const, item: a, date: a.due_date ? parseISO(a.due_date) : null, done: a.status === 'completed' })),
  ].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const da = a.date?.getTime() ?? Infinity;
    const db = b.date?.getTime() ?? Infinity;
    return a.done ? db - da : da - db;
  });

  const isLoading = examsLoading || assignmentsLoading;

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 shrink-0 border-b border-border/40 bg-card flex items-center justify-end px-4 gap-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={openNewExam}>
            <GraduationCap className="h-3.5 w-3.5" />
            {pt ? 'Exame' : 'Exam'}
          </Button>
          <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={openNewAssignment}>
            <Plus className="h-3.5 w-3.5" />
            {pt ? 'Trabalho' : 'Assignment'}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {isLoading ? null : allItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center max-w-sm mx-auto modern-empty-state">
            <div className="modern-empty-editor-icon mb-5">
              <div className="w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto modern-empty-icon">
                <FileText className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {pt ? 'Sem exames ou trabalhos' : 'No exams or assignments'}
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {pt ? 'Adiciona um exame ou trabalho desta cadeira para começar.' : 'Add an exam or assignment for this subject to get started.'}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {allItems.map(({ kind, item, date, done }) => {
              const days = date ? differenceInDays(date, new Date()) : null;
              const isExam = kind === 'exam';
              const exam = isExam ? (item as Exam) : null;
              const assignment = !isExam ? (item as Assignment) : null;

              return (
                <div
                  key={`${kind}-${item.id}`}
                  className={cn(
                    'group flex items-center gap-3 px-4 py-3 rounded-xl border border-border/50 bg-card transition-all duration-150',
                    done ? 'opacity-60' : 'hover:bg-primary/[0.03] hover:border-border'
                  )}
                >
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', isExam ? 'bg-primary/10' : 'bg-secondary')}>
                    {isExam
                      ? <GraduationCap className="h-4 w-4" style={{ color: 'hsl(var(--primary))' }} />
                      : <FileText className="h-4 w-4 text-muted-foreground" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn('font-medium text-sm', done && 'line-through text-muted-foreground')}>{item.title}</span>
                      {isExam && exam?.type && exam.type !== 'normal' && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                          {exam.type === 'resit' ? (pt ? 'Recurso' : 'Resit') : (pt ? 'Especial' : 'Special')}
                        </Badge>
                      )}
                      {assignment && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                          style={{
                            backgroundColor: assignment.priority === 'high' ? 'hsl(var(--destructive) / 0.12)' : assignment.priority === 'medium' ? 'hsl(var(--warning) / 0.12)' : 'hsl(var(--muted))',
                            color: assignment.priority === 'high' ? 'hsl(var(--destructive))' : assignment.priority === 'medium' ? 'hsl(var(--warning))' : 'hsl(var(--muted-foreground))',
                          }}
                        >
                          {assignment.priority === 'high' ? (pt ? 'Alta' : 'High') : assignment.priority === 'medium' ? (pt ? 'Média' : 'Med') : (pt ? 'Baixa' : 'Low')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
                      {date && (
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="h-3 w-3" />
                          {format(date, 'PPP', { locale })}
                        </span>
                      )}
                      {exam?.room && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {exam.room}
                        </span>
                      )}
                      {assignment?.status === 'in_progress' && (
                        <span className="text-primary-ink font-medium">{pt ? 'Em progresso' : 'In progress'}</span>
                      )}
                    </div>
                  </div>

                  {!done && days !== null && (
                    <span
                      className="text-xs font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded-full"
                      style={{ color: daysUntilColor(days), backgroundColor: days <= 3 && days >= 0 ? 'hsl(var(--destructive) / 0.08)' : 'transparent' }}
                    >
                      {daysLabel(days, pt)}
                    </span>
                  )}
                  {done && <CheckCircle2 className="h-4 w-4 text-muted-foreground shrink-0" />}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100 transition-opacity shrink-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {isExam && !done && (
                        <DropdownMenuItem onClick={() => markExamDone(item.id)}>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          {pt ? 'Marcar concluído' : 'Mark completed'}
                        </DropdownMenuItem>
                      )}
                      {!isExam && assignment?.status !== 'completed' && (
                        <>
                          {assignment?.status === 'pending' && (
                            <DropdownMenuItem onClick={() => updateAssignmentStatus(item.id, 'in_progress')}>
                              <Clock className="h-4 w-4 mr-2" />
                              {pt ? 'Iniciar' : 'Start'}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => updateAssignmentStatus(item.id, 'completed')}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            {pt ? 'Concluir' : 'Complete'}
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuItem onClick={() => isExam ? openEditExam(item as Exam) : openEditAssignment(item as Assignment)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        {pt ? 'Editar' : 'Edit'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => isExam ? deleteExam(item.id) : deleteAssignment(item.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        {pt ? 'Eliminar' : 'Delete'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {confirmDialogJsx}

      {/* Exam dialog */}
      <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExam ? (pt ? 'Editar Exame' : 'Edit Exam') : (pt ? 'Novo Exame' : 'New Exam')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>{pt ? 'Título' : 'Title'}</Label>
              <Input value={examForm.title} onChange={e => setExamForm({ ...examForm, title: e.target.value })} placeholder={pt ? 'Exame de Análise Matemática I' : 'Math Analysis I Exam'} autoFocus />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Data' : 'Date'}</Label>
                <Input type="date" value={examForm.date} onChange={e => setExamForm({ ...examForm, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Hora' : 'Time'}</Label>
                <Input type="time" value={examForm.time} onChange={e => setExamForm({ ...examForm, time: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Época' : 'Type'}</Label>
                <Select value={examForm.type} onValueChange={v => setExamForm({ ...examForm, type: v as 'normal' | 'resit' | 'special' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{pt ? 'Normal' : 'Normal'}</SelectItem>
                    <SelectItem value="resit">{pt ? 'Recurso' : 'Resit'}</SelectItem>
                    <SelectItem value="special">{pt ? 'Especial' : 'Special'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Duração (min)' : 'Duration (min)'}</Label>
                <Input type="number" value={examForm.duration} onChange={e => setExamForm({ ...examForm, duration: e.target.value })} placeholder="120" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{pt ? 'Local' : 'Location'}</Label>
              <Input value={examForm.room} onChange={e => setExamForm({ ...examForm, room: e.target.value })} placeholder="Pavilhão 1" />
            </div>
            <div className="space-y-2">
              <Label>{pt ? 'Notas' : 'Notes'}</Label>
              <Textarea value={examForm.notes} onChange={e => setExamForm({ ...examForm, notes: e.target.value })} placeholder={pt ? 'Notas adicionais...' : 'Additional notes...'} rows={2} />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="ghost" onClick={() => setExamDialogOpen(false)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
              <Button onClick={saveExam}>{editingExam ? (pt ? 'Guardar' : 'Save') : (pt ? 'Adicionar' : 'Add')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assignment dialog */}
      <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAssignment ? (pt ? 'Editar Trabalho' : 'Edit Assignment') : (pt ? 'Novo Trabalho' : 'New Assignment')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>{pt ? 'Título' : 'Title'}</Label>
              <Input value={assignmentForm.title} onChange={e => setAssignmentForm({ ...assignmentForm, title: e.target.value })} placeholder={pt ? 'Projeto Final' : 'Final Project'} autoFocus />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Data de Entrega' : 'Due Date'}</Label>
                <Input type="date" value={assignmentForm.due_date} onChange={e => setAssignmentForm({ ...assignmentForm, due_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Prioridade' : 'Priority'}</Label>
                <Select value={assignmentForm.priority} onValueChange={v => setAssignmentForm({ ...assignmentForm, priority: v as Priority })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{pt ? 'Baixa' : 'Low'}</SelectItem>
                    <SelectItem value="medium">{pt ? 'Média' : 'Medium'}</SelectItem>
                    <SelectItem value="high">{pt ? 'Alta' : 'High'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{pt ? 'Descrição' : 'Description'}</Label>
              <Textarea value={assignmentForm.description} onChange={e => setAssignmentForm({ ...assignmentForm, description: e.target.value })} placeholder={pt ? 'Descreve o trabalho...' : 'Describe the assignment...'} rows={3} />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="ghost" onClick={() => setAssignmentDialogOpen(false)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
              <Button onClick={saveAssignment}>{editingAssignment ? (pt ? 'Guardar' : 'Save') : (pt ? 'Adicionar' : 'Add')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
