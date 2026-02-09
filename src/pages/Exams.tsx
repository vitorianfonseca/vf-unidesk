import { useState } from 'react';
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
import { Calendar, Clock, Plus, AlertTriangle, CheckCircle2, BookOpen, Trash2, Pencil, Loader2, FileText, Folder } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ExamMaterialSelector, saveExamMaterials, loadExamMaterials, deleteExamMaterials, type ExamMaterial } from '@/components/exams/ExamMaterialSelector';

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

  const [form, setForm] = useState({
    title: '',
    subject_id: '',
    date: '',
    time: '09:00',
    room: '',
    type: 'normal' as 'normal' | 'resit' | 'special',
    notes: '',
    duration: 120,
  });

  const [selectedMaterials, setSelectedMaterials] = useState<ExamMaterial[]>([]);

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
    setForm({ title: '', subject_id: '', date: '', time: '09:00', room: '', type: 'normal', notes: '', duration: 120 });
    setSelectedMaterials([]);
    setIsDialogOpen(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    const examDate = parseISO(exam.date);
    setForm({
      title: exam.title,
      subject_id: exam.subject_id || '',
      date: format(examDate, 'yyyy-MM-dd'),
      time: format(examDate, 'HH:mm'),
      room: exam.room || '',
      type: (exam.type || 'normal') as 'normal' | 'resit' | 'special',
      notes: exam.notes || '',
      duration: exam.duration || 120,
    });
    // Load associated materials
    setSelectedMaterials(loadExamMaterials(exam.id));
    setIsDialogOpen(true);
  };

  const saveExam = async () => {
    if (!form.title || !form.date) {
      toast.error(language === 'pt' ? 'Preenche o título e a data' : 'Fill in title and date');
      return;
    }

    const examDateTime = new Date(`${form.date}T${form.time}`);

    const examData = {
      title: form.title,
      subject_id: form.subject_id || null,
      date: examDateTime.toISOString(),
      room: form.room || null,
      type: form.type,
      notes: form.notes || null,
      duration: form.duration || null,
      is_completed: false,
    };

    try {
      if (editingExam) {
        await updateExamMutation.mutateAsync({ id: editingExam.id, updates: examData });
        // Save associated materials
        saveExamMaterials(editingExam.id, selectedMaterials);
        toast.success(language === 'pt' ? 'Exame atualizado' : 'Exam updated');
      } else {
        const newExam = await createExamMutation.mutateAsync(examData);
        // Save associated materials for new exam
        if (newExam?.id) {
          saveExamMaterials(newExam.id, selectedMaterials);
        }
        toast.success(language === 'pt' ? 'Exame adicionado' : 'Exam added');
      }
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving exam:', error);
      toast.error(language === 'pt' ? 'Erro ao guardar exame' : 'Error saving exam');
    }
  };

  const deleteExam = async (id: string) => {
    try {
      await deleteExamMutation.mutateAsync(id);
      // Also delete associated materials
      deleteExamMaterials(id);
      toast.success(language === 'pt' ? 'Exame removido' : 'Exam removed');
    } catch (error) {
      console.error('Error deleting exam:', error);
      toast.error(language === 'pt' ? 'Erro ao remover exame' : 'Error removing exam');
    }
  };

  const markAsCompleted = async (id: string) => {
    try {
      await markCompletedMutation.mutateAsync({ id });
      toast.success(language === 'pt' ? 'Exame marcado como concluído' : 'Exam marked as completed');
    } catch (error) {
      console.error('Error marking exam completed:', error);
      toast.error(language === 'pt' ? 'Erro ao marcar exame' : 'Error marking exam');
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
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Exames' : 'Exams'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Gestão de exames e épocas de avaliação' : 'Manage exams and evaluation periods'}
            </p>
          </div>
          <Button onClick={openNewExam}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Exame' : 'Add Exam'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Next Exam */}
          <Card className="p-4 bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Próximo Exame' : 'Next Exam'}</p>
                  {nextExam ? (
                    <>
                      <p className="text-lg font-semibold mt-1">
                        {getSubject(nextExam.subject_id)?.abbreviation || nextExam.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(parseISO(nextExam.date), 'PPP', { locale: language === 'pt' ? pt : enUS })}
                      </p>
                    </>
                  ) : (
                    <p className="text-lg font-semibold mt-1">{language === 'pt' ? 'Nenhum' : 'None'}</p>
                  )}
                </div>
              </div>
              {nextExam && (() => {
                const daysUntil = differenceInDays(parseISO(nextExam.date), new Date());
                const textColor = daysUntil <= 5
                  ? 'text-destructive'
                  : daysUntil <= 14
                    ? 'text-warning'
                    : 'text-success';
                return (
                  <div className={cn("text-2xl font-bold", textColor)}>
                    {daysUntil}d
                  </div>
                );
              })()}
            </div>
          </Card>

          {/* Upcoming Count */}
          <Card className="p-4 bg-card">
            <div className="flex items-center justify-between h-full">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted flex items-center justify-center">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-sm text-muted-foreground leading-tight">{language === 'pt' ? 'Por Fazer' : 'Upcoming'}</p>
                  <p className="text-lg font-semibold leading-tight">{language === 'pt' ? 'Exames' : 'Exams'}</p>
                </div>
              </div>
              <div className="text-2xl font-bold flex items-center">
                {upcomingExams.length}
              </div>
            </div>
          </Card>

          {/* Completed Count */}
          <Card className="p-4 bg-card">
            <div className="flex items-center justify-between h-full">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-sm text-muted-foreground leading-tight">{language === 'pt' ? 'Concluídos' : 'Completed'}</p>
                  <p className="text-lg font-semibold leading-tight">{language === 'pt' ? 'Exames' : 'Exams'}</p>
                </div>
              </div>
              <div className="text-2xl font-bold flex items-center">
                {exams.filter(e => e.is_completed).length}
              </div>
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
        <div className="space-y-3">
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
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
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
                    </div>
                    {/* Show associated materials count */}
                    {(() => {
                      const materials = loadExamMaterials(exam.id);
                      if (materials.length > 0) {
                        const files = materials.filter(m => m.type === 'file').length;
                        const folders = materials.filter(m => m.type === 'folder').length;
                        return (
                          <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>
                              {folders > 0 && `${folders} ${language === 'pt' ? 'pasta' : 'folder'}${folders > 1 ? 's' : ''}`}
                              {folders > 0 && files > 0 && ', '}
                              {files > 0 && `${files} ${language === 'pt' ? 'ficheiro' : 'file'}${files > 1 ? 's' : ''}`}
                            </span>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center gap-2">
                    {getStatusBadge(exam)}
                    {!exam.is_completed && daysUntil >= 0 && (
                      <Button variant="outline" size="sm" onClick={() => markAsCompleted(exam.id)}>
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        {language === 'pt' ? 'Concluir' : 'Complete'}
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
                {!exam.is_completed && daysUntil >= 0 && daysUntil <= 30 && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>{language === 'pt' ? 'Tempo restante' : 'Time remaining'}</span>
                      <span>{daysUntil} {language === 'pt' ? 'dias' : 'days'}</span>
                    </div>
                    <Progress value={Math.max(0, 100 - (daysUntil / 30) * 100)} className="h-1.5 [&>div]:bg-muted-foreground" />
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
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Título' : 'Title'}</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={language === 'pt' ? 'Exame de Análise Matemática I' : 'Math Analysis I Exam'}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                <Select
                  value={form.subject_id}
                  onValueChange={(v) => setForm({ ...form, subject_id: v })}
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
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Época' : 'Type'}</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as 'normal' | 'resit' | 'special' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{language === 'pt' ? 'Normal' : 'Normal'}</SelectItem>
                    <SelectItem value="resit">{language === 'pt' ? 'Recurso' : 'Resit'}</SelectItem>
                    <SelectItem value="special">{language === 'pt' ? 'Especial' : 'Special'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Data' : 'Date'}</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Hora' : 'Time'}</Label>
                <Input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Local' : 'Location'}</Label>
                <Input
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="Pavilhão 1"
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Duração (min)' : 'Duration (min)'}</Label>
                <Input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 120 })}
                  placeholder="120"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Notas' : 'Notes'}</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={language === 'pt' ? 'Notas adicionais...' : 'Additional notes...'}
                rows={2}
              />
            </div>

            {/* Material selector - only show when subject is selected */}
            {form.subject_id && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>{language === 'pt' ? 'Matéria do Exame' : 'Exam Material'}</Label>
                  {selectedMaterials.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {selectedMaterials.length} {language === 'pt' ? 'selecionados' : 'selected'}
                    </span>
                  )}
                </div>
                <ExamMaterialSelector
                  subjectId={form.subject_id}
                  selectedMaterials={selectedMaterials}
                  onSelectionChange={setSelectedMaterials}
                  language={language}
                />
                <p className="text-xs text-muted-foreground">
                  {language === 'pt'
                    ? 'Seleciona os recursos da cadeira que vão sair no exame'
                    : 'Select the subject resources that will be on the exam'}
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={saveExam} disabled={createExamMutation.isPending || updateExamMutation.isPending}>
                {(createExamMutation.isPending || updateExamMutation.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {language === 'pt' ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
