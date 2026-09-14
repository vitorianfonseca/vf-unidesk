import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { examSchema } from '@/schemas/exams.schema';
import type { z } from 'zod';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useExams, useCreateExam, useUpdateExam, useDeleteExam, useMarkExamCompleted } from '@/hooks/use-exams';
import { useSubjects } from '@/hooks/use-subjects';
import type { Exam } from '@/types/subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import { Calendar, Clock, Plus, AlertTriangle, CheckCircle2, BookOpen, Trash2, Pencil, Loader2, Paperclip } from 'lucide-react';
import { ExamMaterialSelector, saveExamMaterials, loadExamMaterials, deleteExamMaterials } from '@/components/exams/ExamMaterialSelector';
import type { ExamMaterial } from '@/components/exams/ExamMaterialSelector';
import { format, differenceInDays, parseISO } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';

type ExamFormData = z.infer<typeof examSchema>;

export default function Exams() {
  const { language } = useLanguage();
  const { exams, isLoading } = useExams();
  const { subjects = [] } = useSubjects();
  const createExamMutation = useCreateExam();
  const updateExamMutation = useUpdateExam();
  const deleteExamMutation = useDeleteExam();
  const markCompletedMutation = useMarkExamCompleted();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [selectedMaterials, setSelectedMaterials] = useState<ExamMaterial[]>([]);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  // Inline grade editing
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null);
  const [gradeInput, setGradeInput] = useState('');

  const formHook = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: '',
      subject_id: '',
      date: '',
      time: '09:00',
      room: '',
      type: 'normal',
      notes: '',
      duration: 120,
    },
  });

  const { confirm, confirmDialogJsx } = useConfirmDialog();

  // Helper to get subject info
  const getSubject = (subjectId: string | null) => {
    return subjects.find(s => s.id === subjectId);
  };

  const getStatusBadge = (exam: Exam) => {
    const examDate = parseISO(exam.date);
    const daysUntil = differenceInDays(examDate, new Date());

    if (exam.is_completed) {
      return (
        <Badge className="bg-success/20 text-green-700">
          {language === 'pt' ? 'Concluído' : 'Completed'}
        </Badge>
      );
    }

    if (daysUntil < 0) {
      return <span className="text-sm text-muted-foreground">—</span>;
    }

    return null;
  };

  const filteredExams = exams.filter(e => {
    const examDate = parseISO(e.date);
    const daysUntil = differenceInDays(examDate, new Date());

    if (filter === 'upcoming') return !e.is_completed && daysUntil >= 0;
    if (filter === 'completed') return e.is_completed;
    return true;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcomingExams = exams.filter(e => !e.is_completed && differenceInDays(parseISO(e.date), new Date()) >= 0);
  const nextExam = upcomingExams.length > 0
    ? upcomingExams.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
    : null;

  const openNewExam = () => {
    setEditingExam(null);
    setSelectedMaterials([]);
    setDatePickerOpen(false);
    formHook.reset({
      title: '',
      subject_id: '',
      date: '',
      time: '09:00',
      room: '',
      type: 'normal',
      notes: '',
      duration: 120,
    });
    setIsDialogOpen(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setSelectedMaterials(loadExamMaterials(exam.id));
    const examDate = parseISO(exam.date);
    formHook.reset({
      title: exam.title,
      subject_id: exam.subject_id || '',
      date: format(examDate, 'yyyy-MM-dd'),
      time: format(examDate, 'HH:mm'),
      room: exam.room || '',
      type: (exam.type || 'normal') as 'normal' | 'resit' | 'special',
      notes: exam.notes || '',
      duration: exam.duration || 120,
    });
    setIsDialogOpen(true);
  };

  const saveExam = async (data: ExamFormData) => {
    const examDateTime = new Date(`${data.date}T${data.time}`);

    const examData = {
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
        await updateExamMutation.mutateAsync({ id: editingExam.id, updates: examData });
        saveExamMaterials(editingExam.id, selectedMaterials);
        toast.success(language === 'pt' ? 'Exame atualizado' : 'Exam updated');
      } else {
        const newExam = await createExamMutation.mutateAsync({ ...examData, grade: null, max_grade: null });
        if (newExam && selectedMaterials.length > 0) {
          saveExamMaterials(newExam.id, selectedMaterials);
        }
        toast.success(language === 'pt' ? 'Exame adicionado' : 'Exam added');
      }
      setIsDialogOpen(false);
      formHook.reset();
      setSelectedMaterials([]);
    } catch (error) {
      logger.error('Error saving exam', error);
      toast.error(language === 'pt' ? 'Erro ao guardar exame' : 'Error saving exam');
    }
  };

  const deleteExam = async (id: string) => {
    const confirmed = await confirm({
      title: language === 'pt' ? 'Eliminar exame' : 'Delete exam',
      description: language === 'pt'
        ? 'Tens a certeza que queres eliminar este exame? Esta ação não pode ser revertida.'
        : 'Are you sure you want to delete this exam? This action cannot be undone.',
      confirmLabel: language === 'pt' ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteExamMutation.mutateAsync(id);
      deleteExamMaterials(id);
      toast.success(language === 'pt' ? 'Exame removido' : 'Exam removed');
    } catch (error) {
      logger.error('Error deleting exam', error);
      toast.error(language === 'pt' ? 'Erro ao remover exame' : 'Error removing exam');
    }
  };

  const openCompleteDialog = async (id: string) => {
    try {
      await markCompletedMutation.mutateAsync({ id });
      toast.success(language === 'pt' ? 'Exame marcado como concluído' : 'Exam marked as completed');
    } catch (error) {
      logger.error('Error marking exam completed', error);
      toast.error(language === 'pt' ? 'Erro ao marcar exame' : 'Error marking exam');
    }
  };

  const startEditGrade = (exam: Exam) => {
    setEditingGradeId(exam.id);
    setGradeInput(exam.grade != null ? String(exam.grade) : '');
  };

  const commitGrade = async (id: string) => {
    setEditingGradeId(null);
    const parsed = parseFloat(gradeInput.replace(',', '.'));
    const grade = gradeInput.trim() !== '' && !isNaN(parsed) ? parsed : undefined;
    try {
      await updateExamMutation.mutateAsync({ id, updates: { grade: grade ?? null } });
    } catch (error) {
      logger.error('Error saving grade', error);
      toast.error(language === 'pt' ? 'Erro ao guardar nota' : 'Error saving grade');
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Hero */}
      <section className="relative rounded-2xl overflow-hidden mb-6 animate-fade-in" style={{ animationDelay: '0ms', animationFillMode: 'backwards' }}>
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%), radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%), linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)` }} />
          <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
        </div>
        <div className="relative px-4 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-muted-foreground mb-1 text-sm">{language === 'pt' ? 'O teu calendário de avaliações' : 'Your assessment calendar'}</p>
            <h1 className="text-2xl font-semibold text-foreground mb-3">{language === 'pt' ? 'Exames' : 'Exams'}</h1>
            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
              {language === 'pt'
                ? 'Regista os teus exames, acompanha as datas e associa materiais de estudo para te preparares melhor.'
                : 'Record your exams, track dates and link study materials to prepare better.'}
            </p>
          </div>
          <Button onClick={openNewExam} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Exame' : 'Add Exam'}
          </Button>
        </div>
      </section>
      <div className="space-y-6 animate-fade-in">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Next Exam */}
          <Card
            className="px-4 py-2 overflow-hidden transition-all duration-200 hover:shadow-md"
            style={{ borderLeft: '3px solid hsl(var(--primary))' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {nextExam ? (
                  <div className="flex items-center gap-2">
                    <p className="text-base font-semibold">
                      {getSubject(nextExam.subject_id)?.abbreviation || nextExam.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(parseISO(nextExam.date), 'PPP', { locale: language === 'pt' ? pt : enUS })}
                    </p>
                  </div>
                ) : (
                  <p className="text-base font-semibold">{language === 'pt' ? 'Nenhum' : 'None'}</p>
                )}
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{language === 'pt' ? 'Próximo Exame' : 'Next Exam'}</p>
              </div>
              {nextExam ? (() => {
                const daysUntil = differenceInDays(parseISO(nextExam.date), new Date());
                return (
                  <span className={cn(
                    "text-lg font-semibold tabular-nums",
                    daysUntil <= 5 ? 'text-destructive' : daysUntil <= 14 ? 'text-warning' : 'text-muted-foreground'
                  )}>
                    {daysUntil}d
                  </span>
                );
              })() : (
                <Calendar className="h-4 w-4 text-muted-foreground/40" />
              )}
            </div>
          </Card>

          {/* Upcoming Count */}
          <Card
            className="px-4 py-2 overflow-hidden transition-all duration-200 hover:shadow-md"
            style={{ borderLeft: '3px solid hsl(var(--warning))' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <p className="text-xl font-semibold tabular-nums">{upcomingExams.length}</p>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{language === 'pt' ? 'Por Fazer' : 'Upcoming'}</p>
              </div>
              <Clock className="h-4 w-4 text-muted-foreground/40" />
            </div>
          </Card>

          {/* Completed Count */}
          <Card
            className="px-4 py-2 overflow-hidden transition-all duration-200 hover:shadow-md"
            style={{ borderLeft: '3px solid hsl(var(--success))' }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <p className="text-xl font-semibold tabular-nums">{exams.filter(e => e.is_completed).length}</p>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{language === 'pt' ? 'Concluídos' : 'Completed'}</p>
              </div>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground/40" />
            </div>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(['all', 'upcoming', 'completed'] as const).map((f) => (
            <Button
              key={f}
              variant="ghost"
              size="sm"
              onClick={() => setFilter(f)}
              className={cn(
                "text-muted-foreground hover:text-foreground hover:bg-muted",
                filter === f && "bg-muted text-foreground font-medium"
              )}
            >
              {f === 'all' && (language === 'pt' ? 'Todos' : 'All')}
              {f === 'upcoming' && (language === 'pt' ? 'Por Fazer' : 'Upcoming')}
              {f === 'completed' && (language === 'pt' ? 'Concluídos' : 'Completed')}
            </Button>
          ))}
        </div>

        {/* Exams List */}
        <div className="space-y-3 mt-8">
          {filteredExams.map((exam) => {
            const examDate = parseISO(exam.date);
            const daysUntil = differenceInDays(examDate, new Date());
            const subject = getSubject(exam.subject_id);

            return (
              <Card
                key={exam.id}
                className="p-4 transition-all hover:shadow-md bg-card"
              >
                <div className="flex items-center gap-4">
                  {/* Subject Icon */}
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg",
                    "bg-secondary text-muted-foreground"
                  )}>
                    {subject?.abbreviation?.slice(0, 2) || exam.title.slice(0, 2).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{exam.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {exam.type === 'normal' && (language === 'pt' ? 'Normal' : 'Normal')}
                        {exam.type === 'resit' && (language === 'pt' ? 'Recurso' : 'Resit')}
                        {exam.type === 'special' && (language === 'pt' ? 'Especial' : 'Special')}
                      </Badge>
                    </div>
                    {subject && (
                      <p className="text-sm text-muted-foreground">{subject.name}</p>
                    )}
                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {format(examDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {format(examDate, 'HH:mm')}
                      </span>
                      {exam.room && (
                        <span className="hidden sm:inline">{exam.room}</span>
                      )}
                      {(() => {
                        const count = loadExamMaterials(exam.id).length;
                        return count > 0 ? (
                          <span className="flex items-center gap-1">
                            <Paperclip className="h-3.5 w-3.5" />
                            {count}
                          </span>
                        ) : null;
                      })()}
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {getStatusBadge(exam)}
                    {!exam.is_completed && daysUntil >= 0 && (
                      <Button variant="outline" size="sm" onClick={() => openCompleteDialog(exam.id)} className="hidden sm:flex" disabled={markCompletedMutation.isPending}>
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        {language === 'pt' ? 'Concluir' : 'Complete'}
                      </Button>
                    )}
                    {!exam.is_completed && daysUntil >= 0 && (
                      <Button variant="ghost" size="icon" onClick={() => openCompleteDialog(exam.id)} className="sm:hidden" disabled={markCompletedMutation.isPending}>
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openEditExam(exam)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteExam(exam.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Progress Bar for upcoming exams */}
                {/* Inline grade — shown for completed exams or past exams */}
                {(exam.is_completed || daysUntil < 0) && (
                  <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-3">
                    <span className="text-xs text-muted-foreground shrink-0">
                      {language === 'pt' ? 'Nota' : 'Grade'}
                    </span>
                    {editingGradeId === exam.id ? (
                      <Input
                        type="number"
                        min="0"
                        max="20"
                        step="0.1"
                        className="h-7 w-24 text-sm px-2"
                        value={gradeInput}
                        onChange={e => setGradeInput(e.target.value)}
                        onBlur={() => commitGrade(exam.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') commitGrade(exam.id);
                          if (e.key === 'Escape') setEditingGradeId(null);
                        }}
                        autoFocus
                        placeholder="0–20"
                      />
                    ) : (
                      <button
                        onClick={() => startEditGrade(exam)}
                        className="text-sm font-medium text-foreground/80 hover:text-foreground tabular-nums px-2 py-0.5 rounded hover:bg-foreground/[0.06] transition-colors min-w-[60px] text-left"
                      >
                        {exam.grade != null
                          ? <>{exam.grade}<span className="text-muted-foreground font-normal text-xs">/{exam.max_grade ?? 20}</span></>
                          : <span className="text-muted-foreground/50 font-normal">{language === 'pt' ? 'Adicionar nota…' : 'Add grade…'}</span>
                        }
                      </button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}

          {filteredExams.length === 0 && (
            <Card className="p-8 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {language === 'pt' ? 'Nenhum exame encontrado' : 'No exams found'}
              </p>
            </Card>
          )}
        </div>
      </div>

      {confirmDialogJsx}

      {/* Add/Edit Exam Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingExam
                ? (language === 'pt' ? 'Editar Exame' : 'Edit Exam')
                : (language === 'pt' ? 'Adicionar Exame' : 'Add Exam')
              }
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={formHook.handleSubmit(saveExam)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Título' : 'Title'}</Label>
              <Input
                {...formHook.register('title')}
                placeholder={language === 'pt' ? 'Exame de Análise Matemática I' : 'Math Analysis I Exam'}
              />
              {formHook.formState.errors.title && (
                <p className="text-sm text-destructive">{formHook.formState.errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                <Select
                  value={formHook.watch('subject_id')}
                  onValueChange={(v) => formHook.setValue('subject_id', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'pt' ? 'Selecionar...' : 'Select...'} />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.abbreviation} - {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formHook.formState.errors.subject_id && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.subject_id.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Época' : 'Type'}</Label>
                <Select
                  value={formHook.watch('type')}
                  onValueChange={(v) => formHook.setValue('type', v as 'normal' | 'resit' | 'special')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{language === 'pt' ? 'Normal' : 'Normal'}</SelectItem>
                    <SelectItem value="resit">{language === 'pt' ? 'Recurso' : 'Resit'}</SelectItem>
                    <SelectItem value="special">{language === 'pt' ? 'Especial' : 'Special'}</SelectItem>
                  </SelectContent>
                </Select>
                {formHook.formState.errors.type && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.type.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Data' : 'Date'}</Label>
                <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !formHook.watch('date') && 'text-muted-foreground'
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formHook.watch('date')
                        ? format(parseISO(formHook.watch('date')), 'PPP', { locale: language === 'pt' ? pt : enUS })
                        : (language === 'pt' ? 'Selecionar data' : 'Pick a date')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarUI
                      mode="single"
                      selected={formHook.watch('date') ? parseISO(formHook.watch('date')) : undefined}
                      onSelect={(date) => {
                        formHook.setValue('date', date ? format(date, 'yyyy-MM-dd') : '', { shouldValidate: true });
                        setDatePickerOpen(false);
                      }}
                      locale={language === 'pt' ? pt : enUS}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {formHook.formState.errors.date && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.date.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Hora' : 'Time'}</Label>
                <Input
                  type="time"
                  {...formHook.register('time')}
                />
                {formHook.formState.errors.time && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.time.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Local' : 'Location'}</Label>
                <Input
                  {...formHook.register('room')}
                  placeholder="Pavilhão 1"
                />
                {formHook.formState.errors.room && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.room.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Duração (min)' : 'Duration (min)'}</Label>
                <Input
                  type="number"
                  {...formHook.register('duration', { valueAsNumber: true })}
                  placeholder="120"
                />
                {formHook.formState.errors.duration && (
                  <p className="text-sm text-destructive">{formHook.formState.errors.duration.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Notas' : 'Notes'}</Label>
              <Textarea
                {...formHook.register('notes')}
                placeholder={language === 'pt' ? 'Notas adicionais...' : 'Additional notes...'}
                rows={2}
              />
              {formHook.formState.errors.notes && (
                <p className="text-sm text-destructive">{formHook.formState.errors.notes.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5" />
                {language === 'pt' ? 'Recursos' : 'Resources'}
                {selectedMaterials.length > 0 && (
                  <span className="text-xs text-muted-foreground font-normal">
                    ({selectedMaterials.length} {language === 'pt' ? 'selecionado(s)' : 'selected'})
                  </span>
                )}
              </Label>
              <ExamMaterialSelector
                subjectId={formHook.watch('subject_id') || null}
                selectedMaterials={selectedMaterials}
                onSelectionChange={setSelectedMaterials}
                language={language}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button type="submit" disabled={createExamMutation.isPending || updateExamMutation.isPending}>
                {(createExamMutation.isPending || updateExamMutation.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {language === 'pt' ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
