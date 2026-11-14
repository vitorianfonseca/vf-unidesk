import { Quiet } from "@/components/editorial/Quiet";
import { useState } from 'react';
import {
  GraduationCap, Plus, Clock, Check,
  Trash2, Pencil, MoreHorizontal,
} from 'lucide-react';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { pt as ptLocale, enUS } from 'date-fns/locale';
import { useLanguage } from '@/hooks/useLanguage';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useSubjectExams, useCreateExam, useUpdateExam, useDeleteExam, useMarkExamCompleted } from '@/hooks/use-exams';
import { useSubjectAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment, useUpdateAssignmentStatus } from '@/hooks/use-assignments';
import type { Exam, Assignment, AssignmentStatus, Priority } from '@/types/subjects';
import { Button } from '@/components/ui/button';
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

function daysLabel(days: number, pt: boolean) {
  if (days < 0) return pt ? 'Em atraso' : 'Overdue';
  if (days === 0) return pt ? 'Hoje' : 'Today';
  if (days === 1) return pt ? 'Amanhã' : 'Tomorrow';
  return pt ? `${days} dias` : `${days} days`;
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
      due_date: assignmentForm.due_date ? new Date(`${assignmentForm.due_date}T23:59:00`).toISOString() : null,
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
      <div className="flex h-11 shrink-0 items-center justify-end gap-2 border-b hair px-5 md:px-8">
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

      <div className="flex-1 overflow-auto">
        <div className="page-in mx-auto w-full max-w-[1100px] px-6 pb-16 pt-10 md:px-12">
        {isLoading ? null : allItems.length === 0 ? (
          <Quiet
            title={pt ? 'Sem exames nem trabalhos.' : 'No exams or assignments.'}
            body={pt ? 'Adiciona um exame ou um trabalho desta cadeira e ele aparece aqui, por ordem de data.' : 'Add an exam or an assignment for this subject and it shows up here, ordered by date.'}
          >
            <button type="button" className="link-line text-[15px]" onClick={openNewExam}><GraduationCap className="h-4 w-4" />{pt ? 'Novo exame' : 'New exam'}</button>
            <button type="button" className="link-line text-[15px]" onClick={openNewAssignment}><Plus className="h-4 w-4" />{pt ? 'Novo trabalho' : 'New assignment'}</button>
          </Quiet>
        ) : (
          <ol className="border-t hair">
            {allItems.map(({ kind, item, date, done }, i) => {
              const days = date ? differenceInCalendarDays(date, new Date()) : null;
              const isExam = kind === 'exam';
              const exam = isExam ? (item as Exam) : null;
              const assignment = !isExam ? (item as Assignment) : null;
              const kindLabel = isExam
                ? exam?.type === 'resit' ? (pt ? 'Exame de recurso' : 'Resit exam') : exam?.type === 'special' ? (pt ? 'Exame especial' : 'Special exam') : (pt ? 'Exame' : 'Exam')
                : (pt ? 'Trabalho' : 'Assignment');
              const meta = [
                kindLabel,
                date ? format(date, 'PPP', { locale }) : null,
                exam?.room || null,
                assignment?.priority === 'high' ? (pt ? 'prioridade alta' : 'high priority') : null,
                assignment?.status === 'in_progress' ? (pt ? 'em progresso' : 'in progress') : null,
              ].filter(Boolean).join(' · ');

              return (
                <li
                  key={`${kind}-${item.id}`}
                  className={cn('group flex items-center gap-4 border-b hair py-4 transition-[padding] duration-300 ease-out hover:pl-3 sm:gap-5', done && 'opacity-50')}
                >
                  <span className="t-num w-8 shrink-0 text-[20px] !text-primary">{String(i + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-[17px] font-medium text-[hsl(var(--ink))] sm:truncate', done && 'line-through decoration-1')}>{item.title}</p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{meta}</p>
                  </div>

                  {!done && days !== null && (
                    <span className={cn('shrink-0 text-[14px] font-medium tabular-nums', days < 0 ? 'text-destructive' : days <= 3 ? 'text-[hsl(var(--ink))]' : 'text-muted-foreground')}>
                      {daysLabel(days, pt)}
                    </span>
                  )}

                  {!done ? (
                    <button
                      type="button"
                      aria-label={`${pt ? 'Marcar como concluído' : 'Mark as completed'}: ${item.title}`}
                      onClick={() => isExam ? markExamDone(item.id) : updateAssignmentStatus(item.id, 'completed')}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--ink)/0.3)] text-transparent transition-all duration-300 hover:scale-110 hover:border-primary hover:bg-primary hover:text-[hsl(var(--ink))]"
                    >
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[hsl(var(--ink))]"><Check className="h-4 w-4" strokeWidth={2.5} /></span>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" aria-label={pt ? 'Mais ações' : 'More actions'} className="h-8 w-8 shrink-0 p-0 text-muted-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {!isExam && assignment?.status === 'pending' && (
                        <DropdownMenuItem onClick={() => updateAssignmentStatus(item.id, 'in_progress')}>
                          <Clock className="h-4 w-4 mr-2" />
                          {pt ? 'Iniciar' : 'Start'}
                        </DropdownMenuItem>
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
                </li>
              );
            })}
          </ol>
        )}
        </div>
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
