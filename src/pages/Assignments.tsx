import { useState } from 'react';
import { PageTitle } from '@/components/editorial/PageTitle';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { examSchema } from '@/schemas/exams.schema';
import { assignmentSchema } from '@/schemas/assignments.schema';
import type { z } from 'zod';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useExams, useCreateExam, useUpdateExam, useDeleteExam, useMarkExamCompleted } from '@/hooks/use-exams';
import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment, useUpdateAssignmentStatus } from '@/hooks/use-assignments';
import { useSubjects } from '@/hooks/use-subjects';
import type { Exam, Assignment, AssignmentStatus, Priority } from '@/types/subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExamMaterialSelector, saveExamMaterials, loadExamMaterials, deleteExamMaterials } from '@/components/exams/ExamMaterialSelector';
import type { ExamMaterial } from '@/components/exams/ExamMaterialSelector';
import {
  GraduationCap, FileText, Plus, Clock, CheckCircle2,
  Trash2, Pencil, Calendar, Loader2, Paperclip, MoreHorizontal, MapPin,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format, differenceInCalendarDays, parseISO } from 'date-fns';
import { pt as ptLocale, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';

type ExamFormData = z.infer<typeof examSchema>;
type AssignmentFormData = z.infer<typeof assignmentSchema>;

type FilterTab = 'all' | 'exams' | 'assignments' | 'completed';

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysUntilColor(days: number) {
  if (days < 0) return 'hsl(var(--muted-foreground))';
  if (days <= 3) return 'hsl(var(--destructive))';
  if (days <= 7) return 'hsl(var(--warning))';
  return 'hsl(var(--muted-foreground))';
}

function daysLabel(days: number, lang: string) {
  if (days < 0) return lang === 'pt' ? 'Em atraso' : 'Overdue';
  if (days === 0) return lang === 'pt' ? 'Hoje' : 'Today';
  if (days === 1) return lang === 'pt' ? 'Amanhã' : 'Tomorrow';
  return `${days}d`;
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function Assignments() {
  const { language } = useLanguage();
  const pt = language === 'pt';

  const { exams, isLoading: examsLoading } = useExams();
  const { assignments, isLoading: assignmentsLoading } = useAssignments();
  const { subjects = [] } = useSubjects();

  const createExamMutation = useCreateExam();
  const updateExamMutation = useUpdateExam();
  const deleteExamMutation = useDeleteExam();
  const markExamCompletedMutation = useMarkExamCompleted();

  const createAssignmentMutation = useCreateAssignment();
  const updateAssignmentMutation = useUpdateAssignment();
  const deleteAssignmentMutation = useDeleteAssignment();
  const updateStatusMutation = useUpdateAssignmentStatus();

  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const [tab, setTab] = useState<FilterTab>('all');

  // Exam dialog state
  const [examDialogOpen, setExamDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [selectedMaterials, setSelectedMaterials] = useState<ExamMaterial[]>([]);
  const [examDatePickerOpen, setExamDatePickerOpen] = useState(false);

  // Assignment dialog state
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentDatePickerOpen, setAssignmentDatePickerOpen] = useState(false);

  const examForm = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: { title: '', subject_id: '', date: '', time: '09:00', room: '', type: 'normal', notes: '', duration: 120 },
  });

  const assignmentForm = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: { title: '', subject_id: '', description: '', due_date: '', priority: 'medium' },
  });

  const getSubject = (id: string | null) => subjects.find(s => s.id === id);

  // ── Stats ──────────────────────────────────────────────────────────────────

  const upcomingExams = exams.filter(e => !e.is_completed && differenceInCalendarDays(parseISO(e.date), new Date()) >= 0);
  const nextExam = [...upcomingExams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0] ?? null;
  const pendingAssignments = assignments.filter(a => a.status !== 'completed');
  const urgentCount = [
    ...upcomingExams.filter(e => differenceInCalendarDays(parseISO(e.date), new Date()) <= 3),
    ...pendingAssignments.filter(a => a.due_date && differenceInCalendarDays(parseISO(a.due_date), new Date()) <= 3),
  ].length;

  // ── Unified list ──────────────────────────────────────────────────────────

  type ListItem =
    | { kind: 'exam'; item: Exam; date: Date | null; done: boolean }
    | { kind: 'assignment'; item: Assignment; date: Date | null; done: boolean };

  const allItems: ListItem[] = [
    ...exams.map(e => ({ kind: 'exam' as const, item: e, date: parseISO(e.date), done: e.is_completed })),
    ...assignments.map(a => ({ kind: 'assignment' as const, item: a, date: a.due_date ? parseISO(a.due_date) : null, done: a.status === 'completed' })),
  ].sort((a, b) => {
    // Pending first, sorted by date asc; done items at end sorted by date desc
    if (a.done !== b.done) return a.done ? 1 : -1;
    const da = a.date?.getTime() ?? Infinity;
    const db = b.date?.getTime() ?? Infinity;
    return a.done ? db - da : da - db;
  });

  const filteredItems = allItems.filter(x => {
    if (tab === 'all') return true;
    if (tab === 'exams') return x.kind === 'exam';
    if (tab === 'assignments') return x.kind === 'assignment';
    if (tab === 'completed') return x.done;
    return true;
  });

  // ── Exam handlers ─────────────────────────────────────────────────────────

  const openNewExam = () => {
    setEditingExam(null);
    setSelectedMaterials([]);
    setExamDatePickerOpen(false);
    examForm.reset({ title: '', subject_id: '', date: '', time: '09:00', room: '', type: 'normal', notes: '', duration: 120 });
    setExamDialogOpen(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setSelectedMaterials(loadExamMaterials(exam.id));
    const d = parseISO(exam.date);
    examForm.reset({
      title: exam.title,
      subject_id: exam.subject_id || '',
      date: format(d, 'yyyy-MM-dd'),
      time: format(d, 'HH:mm'),
      room: exam.room || '',
      type: (exam.type || 'normal') as 'normal' | 'resit' | 'special',
      notes: exam.notes || '',
      duration: exam.duration || 120,
    });
    setExamDialogOpen(true);
  };

  const saveExam = async (data: ExamFormData) => {
    const examDateTime = new Date(`${data.date}T${data.time}`);
    const payload = {
      title: data.title,
      subject_id: data.subject_id || null,
      date: examDateTime.toISOString(),
      room: data.room || null,
      type: data.type,
      notes: data.notes || null,
      duration: data.duration || null,
      is_completed: false,
    };
    try {
      if (editingExam) {
        await updateExamMutation.mutateAsync({ id: editingExam.id, updates: payload });
        saveExamMaterials(editingExam.id, selectedMaterials);
        toast.success(pt ? 'Exame atualizado' : 'Exam updated');
      } else {
        const newExam = await createExamMutation.mutateAsync({ ...payload, grade: null, max_grade: null });
        if (newExam && selectedMaterials.length > 0) saveExamMaterials(newExam.id, selectedMaterials);
        toast.success(pt ? 'Exame adicionado' : 'Exam added');
      }
      setExamDialogOpen(false);
      examForm.reset();
      setSelectedMaterials([]);
    } catch (err) {
      logger.error('Error saving exam', err);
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
      deleteExamMaterials(id);
      toast.success(pt ? 'Exame removido' : 'Exam removed');
    } catch (err) {
      logger.error('Error deleting exam', err);
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  const markExamDone = async (id: string) => {
    try {
      await markExamCompletedMutation.mutateAsync({ id });
      toast.success(pt ? 'Exame concluído' : 'Exam completed');
    } catch (err) {
      logger.error('Error completing exam', err);
    }
  };

  // ── Assignment handlers ───────────────────────────────────────────────────

  const openNewAssignment = () => {
    setEditingAssignment(null);
    assignmentForm.reset({ title: '', subject_id: '', description: '', due_date: '', priority: 'medium' });
    setAssignmentDialogOpen(true);
  };

  const openEditAssignment = (a: Assignment) => {
    setEditingAssignment(a);
    assignmentForm.reset({
      title: a.title,
      subject_id: a.subject_id || '',
      description: a.description || '',
      due_date: a.due_date ? format(parseISO(a.due_date), 'yyyy-MM-dd') : '',
      priority: a.priority,
    });
    setAssignmentDialogOpen(true);
  };

  const saveAssignment = assignmentForm.handleSubmit(async (data) => {
    const payload = {
      title: data.title,
      subject_id: data.subject_id || null,
      description: data.description || null,
      // Fim do dia local: new Date('aaaa-mm-dd') é meia-noite UTC e a oeste de Greenwich caía na véspera.
      due_date: data.due_date ? new Date(`${data.due_date}T23:59:00`).toISOString() : null,
      priority: data.priority,
      status: 'pending' as AssignmentStatus,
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
      assignmentForm.reset();
      setAssignmentDialogOpen(false);
    } catch (err) {
      logger.error('Error saving assignment', err);
      toast.error(pt ? 'Erro ao guardar trabalho' : 'Error saving assignment');
    }
  });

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
    } catch (err) {
      logger.error('Error deleting assignment', err);
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  const updateAssignmentStatus = async (id: string, status: AssignmentStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status });
    } catch (err) {
      logger.error('Error updating status', err);
    }
  };

  const isLoading = examsLoading || assignmentsLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const dueDate = assignmentForm.watch('due_date');

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <PageTitle size="md" heavy={pt ? 'Exames' : 'Exams'} thin={pt ? '&Trabalhos' : '&Assignments'} script={pt ? 'prazos' : 'deadlines'} className="mb-3" />
            <p className="text-sm text-muted-foreground mt-0.5">
              {pt ? 'Datas, prazos e o que está por fazer' : "Dates, deadlines and what's left to do"}
            </p>
          </div>
          <div className="flex gap-2 self-start sm:self-auto">
            <Button variant="outline" size="sm" onClick={openNewExam} className="gap-1.5">
              <GraduationCap className="h-4 w-4" />
              {pt ? 'Exame' : 'Exam'}
            </Button>
            <Button size="sm" onClick={openNewAssignment} className="gap-1.5">
              <Plus className="h-4 w-4" />
              {pt ? 'Trabalho' : 'Assignment'}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="px-4 py-3">
            <p className="text-xs text-muted-foreground mb-1">{pt ? 'Próximo exame' : 'Next exam'}</p>
            {nextExam ? (
              <>
                <p className="font-semibold text-sm truncate">{getSubject(nextExam.subject_id)?.abbreviation || nextExam.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(parseISO(nextExam.date), 'dd MMM', { locale: pt ? ptLocale : enUS })}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">—</p>
            )}
          </Card>
          <Card className="px-4 py-3">
            <p className="text-xs text-muted-foreground mb-1">{pt ? 'Exames por fazer' : 'Upcoming exams'}</p>
            <p className="text-2xl font-bold leading-none">{upcomingExams.length}</p>
          </Card>
          <Card className="px-4 py-3">
            <p className="text-xs text-muted-foreground mb-1">{pt ? 'Trabalhos pendentes' : 'Pending work'}</p>
            <p className="text-2xl font-bold leading-none">{pendingAssignments.length}</p>
          </Card>
          <Card className="px-4 py-3">
            <p className="text-xs text-muted-foreground mb-1">{pt ? 'Urgentes (≤3 dias)' : 'Urgent (≤3 days)'}</p>
            <p className="text-2xl font-bold leading-none" style={{ color: urgentCount > 0 ? 'hsl(var(--destructive))' : undefined }}>
              {urgentCount}
            </p>
          </Card>
        </div>

        {/* Tabs + list */}
        <div>
          <Tabs value={tab} onValueChange={v => setTab(v as FilterTab)} className="mb-4">
            <TabsList className="h-9">
              <TabsTrigger value="all" className="text-xs">{pt ? 'Todos' : 'All'}</TabsTrigger>
              <TabsTrigger value="exams" className="text-xs">{pt ? 'Exames' : 'Exams'}</TabsTrigger>
              <TabsTrigger value="assignments" className="text-xs">{pt ? 'Trabalhos' : 'Assignments'}</TabsTrigger>
              <TabsTrigger value="completed" className="text-xs">{pt ? 'Concluídos' : 'Completed'}</TabsTrigger>
            </TabsList>
          </Tabs>

          {filteredItems.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-secondary/60 flex items-center justify-center mb-4">
                <FileText className="h-7 w-7 text-muted-foreground/40" />
              </div>
              <p className="font-medium text-foreground/80 mb-1">{pt ? 'Nada por aqui' : 'Nothing here'}</p>
              <p className="text-sm text-muted-foreground">
                {pt ? 'Adiciona um exame ou trabalho para começar.' : 'Add an exam or assignment to get started.'}
              </p>
            </Card>
          ) : (
            <div className="space-y-1.5">
              {filteredItems.map(({ kind, item, date, done }) => {
                const days = date ? differenceInCalendarDays(date, new Date()) : null;
                const subject = getSubject(item.subject_id ?? null);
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
                    {/* Type icon */}
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                      isExam ? 'bg-primary/10' : 'bg-secondary'
                    )}>
                      {isExam
                        ? <GraduationCap className="h-4 w-4" style={{ color: 'hsl(var(--primary))' }} />
                        : <FileText className="h-4 w-4 text-muted-foreground" />
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn('font-medium text-sm', done && 'line-through text-muted-foreground')}>
                          {item.title}
                        </span>
                        {subject && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                            {subject.abbreviation || subject.name}
                          </Badge>
                        )}
                        {isExam && exam?.type && exam.type !== 'normal' && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                            {exam.type === 'resit' ? (pt ? 'Recurso' : 'Resit') : (pt ? 'Especial' : 'Special')}
                          </Badge>
                        )}
                        {assignment && (
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                            style={{
                              backgroundColor: assignment.priority === 'high'
                                ? 'hsl(var(--destructive) / 0.12)'
                                : assignment.priority === 'medium'
                                ? 'hsl(var(--warning) / 0.12)'
                                : 'hsl(var(--muted))',
                              color: assignment.priority === 'high'
                                ? 'hsl(var(--destructive))'
                                : assignment.priority === 'medium'
                                ? 'hsl(var(--warning))'
                                : 'hsl(var(--muted-foreground))',
                            }}
                          >
                            {assignment.priority === 'high' ? (pt ? 'Alta' : 'High')
                              : assignment.priority === 'medium' ? (pt ? 'Média' : 'Med')
                              : (pt ? 'Baixa' : 'Low')}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
                        {date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(date, 'PPP', { locale: pt ? ptLocale : enUS })}
                          </span>
                        )}
                        {exam?.room && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {exam.room}
                          </span>
                        )}
                        {isExam && loadExamMaterials(item.id).length > 0 && (
                          <span className="flex items-center gap-1">
                            <Paperclip className="h-3 w-3" />
                            {loadExamMaterials(item.id).length}
                          </span>
                        )}
                        {assignment?.status === 'in_progress' && (
                          <span className="text-primary font-medium">{pt ? 'Em progresso' : 'In progress'}</span>
                        )}
                      </div>
                    </div>

                    {/* Days pill */}
                    {!done && days !== null && (
                      <span
                        className="text-xs font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded-full"
                        style={{
                          color: daysUntilColor(days),
                          backgroundColor: days <= 3 && days >= 0
                            ? 'hsl(var(--destructive) / 0.08)'
                            : 'transparent',
                        }}
                      >
                        {daysLabel(days, language)}
                      </span>
                    )}

                    {/* Done indicator */}
                    {done && (
                      <CheckCircle2 className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    )}

                    {/* Actions */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost" size="sm"
                          className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        >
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
      </div>

      {confirmDialogJsx}

      {/* ── Exam Dialog ─────────────────────────────────────────────────────── */}
      <Dialog open={examDialogOpen} onOpenChange={setExamDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingExam ? (pt ? 'Editar Exame' : 'Edit Exam') : (pt ? 'Novo Exame' : 'New Exam')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={examForm.handleSubmit(saveExam)} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>{pt ? 'Título' : 'Title'}</Label>
              <Input {...examForm.register('title')} placeholder={pt ? 'Exame de Análise Matemática I' : 'Math Analysis I Exam'} />
              {examForm.formState.errors.title && (
                <p className="text-sm text-destructive">{examForm.formState.errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Cadeira' : 'Subject'}</Label>
                <Select value={examForm.watch('subject_id')} onValueChange={v => examForm.setValue('subject_id', v)}>
                  <SelectTrigger><SelectValue placeholder={pt ? 'Selecionar...' : 'Select...'} /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.abbreviation} – {s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Época' : 'Type'}</Label>
                <Select value={examForm.watch('type')} onValueChange={v => examForm.setValue('type', v as 'normal' | 'resit' | 'special')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{pt ? 'Normal' : 'Normal'}</SelectItem>
                    <SelectItem value="resit">{pt ? 'Recurso' : 'Resit'}</SelectItem>
                    <SelectItem value="special">{pt ? 'Especial' : 'Special'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Data' : 'Date'}</Label>
                <Popover open={examDatePickerOpen} onOpenChange={setExamDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button type="button" variant="outline" className={cn('w-full justify-start text-left font-normal', !examForm.watch('date') && 'text-muted-foreground')}>
                      <Calendar className="mr-2 h-4 w-4" />
                      {examForm.watch('date')
                        ? format(parseISO(examForm.watch('date')), 'PPP', { locale: pt ? ptLocale : enUS })
                        : (pt ? 'Selecionar data' : 'Pick a date')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarUI
                      mode="single"
                      selected={examForm.watch('date') ? parseISO(examForm.watch('date')) : undefined}
                      onSelect={d => { examForm.setValue('date', d ? format(d, 'yyyy-MM-dd') : '', { shouldValidate: true }); setExamDatePickerOpen(false); }}
                      locale={pt ? ptLocale : enUS}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {examForm.formState.errors.date && (
                  <p className="text-sm text-destructive">{examForm.formState.errors.date.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Hora' : 'Time'}</Label>
                <Input type="time" {...examForm.register('time')} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Local' : 'Location'}</Label>
                <Input {...examForm.register('room')} placeholder="Pavilhão 1" />
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Duração (min)' : 'Duration (min)'}</Label>
                <Input type="number" {...examForm.register('duration', { valueAsNumber: true })} placeholder="120" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{pt ? 'Notas' : 'Notes'}</Label>
              <Textarea {...examForm.register('notes')} placeholder={pt ? 'Notas adicionais...' : 'Additional notes...'} rows={2} />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5" />
                {pt ? 'Recursos' : 'Resources'}
                {selectedMaterials.length > 0 && (
                  <span className="text-xs text-muted-foreground font-normal">({selectedMaterials.length})</span>
                )}
              </Label>
              <ExamMaterialSelector
                subjectId={examForm.watch('subject_id') || null}
                selectedMaterials={selectedMaterials}
                onSelectionChange={setSelectedMaterials}
                language={language}
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="ghost" onClick={() => setExamDialogOpen(false)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
              <Button type="submit" disabled={createExamMutation.isPending || updateExamMutation.isPending}>
                {(createExamMutation.isPending || updateExamMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {pt ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Assignment Dialog ────────────────────────────────────────────────── */}
      <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAssignment ? (pt ? 'Editar Trabalho' : 'Edit Assignment') : (pt ? 'Novo Trabalho' : 'New Assignment')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>{pt ? 'Título' : 'Title'}</Label>
              <Input {...assignmentForm.register('title')} placeholder={pt ? 'Projeto Final' : 'Final Project'} />
              {assignmentForm.formState.errors.title && (
                <p className="text-destructive text-sm">{assignmentForm.formState.errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{pt ? 'Cadeira' : 'Subject'}</Label>
                <Select value={assignmentForm.watch('subject_id')} onValueChange={v => assignmentForm.setValue('subject_id', v)}>
                  <SelectTrigger><SelectValue placeholder={pt ? 'Selecionar...' : 'Select...'} /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.abbreviation} – {s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{pt ? 'Prioridade' : 'Priority'}</Label>
                <Select value={assignmentForm.watch('priority')} onValueChange={v => assignmentForm.setValue('priority', v as Priority)}>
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
              <Label>{pt ? 'Data de Entrega' : 'Due Date'}</Label>
              <Popover open={assignmentDatePickerOpen} onOpenChange={setAssignmentDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className={cn('w-full justify-start text-left font-normal', !dueDate && 'text-muted-foreground')}>
                    <Calendar className="mr-2 h-4 w-4" />
                    {dueDate
                      ? format(parseISO(dueDate), 'PPP', { locale: pt ? ptLocale : enUS })
                      : (pt ? 'Selecionar data' : 'Pick a date')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarUI
                    mode="single"
                    selected={dueDate ? parseISO(dueDate) : undefined}
                    onSelect={d => { assignmentForm.setValue('due_date', d ? format(d, 'yyyy-MM-dd') : '', { shouldValidate: true }); setAssignmentDatePickerOpen(false); }}
                    locale={pt ? ptLocale : enUS}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>{pt ? 'Descrição' : 'Description'}</Label>
              <Textarea {...assignmentForm.register('description')} placeholder={pt ? 'Descreve o trabalho...' : 'Describe the assignment...'} rows={3} />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <Button variant="ghost" onClick={() => setAssignmentDialogOpen(false)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
              <Button onClick={saveAssignment} disabled={createAssignmentMutation.isPending || updateAssignmentMutation.isPending}>
                {(createAssignmentMutation.isPending || updateAssignmentMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {pt ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
