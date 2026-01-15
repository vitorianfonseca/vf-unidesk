import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useAcademicEvents, Exam } from '@/hooks/useAcademicEvents';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Calendar, Clock, Plus, AlertTriangle, CheckCircle2, BookOpen, Trash2, Pencil } from 'lucide-react';
import { format, differenceInDays, isPast, isToday, addDays } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Exams() {
  const { language } = useLanguage();
  const { exams, addExam, updateExam, deleteExam: removeExam, markExamCompleted } = useAcademicEvents();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  const [form, setForm] = useState({
    subject: '',
    abbreviation: '',
    date: '',
    time: '09:00',
    location: '',
    type: 'normal' as 'normal' | 'recurso' | 'especial',
  });

  const getStatusBadge = (exam: Exam) => {
    const daysUntil = differenceInDays(exam.date, new Date());

    if (exam.status === 'completed') {
      return (
        <Badge className="bg-success/20 text-green-700">
          {language === 'pt' ? 'Concluído' : 'Completed'}
        </Badge>
      );
    }

    if (daysUntil < 0) {
      return <span className="text-sm text-muted-foreground">—</span>;
    }

    return null; // No badge for upcoming exams
  };

  const getCountdown = (date: Date) => {
    const days = differenceInDays(date, new Date());
    if (days < 0) return null;
    if (days === 0) return language === 'pt' ? 'Hoje' : 'Today';
    if (days === 1) return language === 'pt' ? 'Amanhã' : 'Tomorrow';
    return `${days} ${language === 'pt' ? 'dias' : 'days'}`;
  };

  const filteredExams = exams.filter(e => {
    if (filter === 'upcoming') return e.status === 'upcoming';
    if (filter === 'completed') return e.status === 'completed';
    return true;
  }).sort((a, b) => a.date.getTime() - b.date.getTime());

  const upcomingExams = exams.filter(e => e.status === 'upcoming');
  const nextExam = upcomingExams.length > 0 ? upcomingExams.sort((a, b) => a.date.getTime() - b.date.getTime())[0] : null;

  const openNewExam = () => {
    setEditingExam(null);
    setForm({ subject: '', abbreviation: '', date: '', time: '09:00', location: '', type: 'normal' });
    setIsDialogOpen(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setForm({
      subject: exam.subject,
      abbreviation: exam.abbreviation,
      date: format(exam.date, 'yyyy-MM-dd'),
      time: exam.time,
      location: exam.location,
      type: exam.type,
    });
    setIsDialogOpen(true);
  };

  const saveExam = () => {
    if (!form.subject || !form.date) return;

    if (editingExam) {
      updateExam(editingExam.id, {
        subject: form.subject,
        abbreviation: form.abbreviation,
        date: new Date(form.date),
        time: form.time,
        location: form.location,
        type: form.type,
      });
      toast.success(language === 'pt' ? 'Exame atualizado' : 'Exam updated');
    } else {
      addExam({
        subject: form.subject,
        abbreviation: form.abbreviation,
        date: new Date(form.date),
        time: form.time,
        location: form.location,
        type: form.type,
        status: 'upcoming',
      });
      toast.success(language === 'pt' ? 'Exame adicionado' : 'Exam added');
    }
    setIsDialogOpen(false);
  };

  const deleteExam = (id: string) => {
    removeExam(id);
    toast.success(language === 'pt' ? 'Exame removido' : 'Exam removed');
  };

  const markAsCompleted = (id: string, grade?: number) => {
    markExamCompleted(id, grade);
  };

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
                      <p className="text-lg font-semibold mt-1">{nextExam.abbreviation}</p>
                      <p className="text-sm text-muted-foreground">{format(nextExam.date, 'PPP', { locale: language === 'pt' ? pt : enUS })}</p>
                    </>
                  ) : (
                    <p className="text-lg font-semibold mt-1">{language === 'pt' ? 'Nenhum' : 'None'}</p>
                  )}
                </div>
              </div>
              {nextExam && (() => {
                const daysUntil = differenceInDays(nextExam.date, new Date());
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
                {exams.filter(e => e.status === 'completed').length}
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
            const daysUntil = differenceInDays(exam.date, new Date());
            const isUrgent = daysUntil >= 0 && daysUntil <= 3;
            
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
                    {exam.abbreviation.slice(0, 2)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{exam.subject}</h3>
                      <Badge variant="outline" className="text-xs">
                        {exam.type === 'normal' && (language === 'pt' ? 'Normal' : 'Normal')}
                        {exam.type === 'recurso' && (language === 'pt' ? 'Recurso' : 'Resit')}
                        {exam.type === 'especial' && (language === 'pt' ? 'Especial' : 'Special')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {format(exam.date, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {exam.time}
                      </span>
                      {exam.location && (
                        <span className="hidden sm:inline">{exam.location}</span>
                      )}
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center gap-2">
                    {getStatusBadge(exam)}
                    <Button variant="ghost" size="icon" onClick={() => openEditExam(exam)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteExam(exam.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Progress Bar for upcoming exams */}
                {exam.status === 'upcoming' && daysUntil >= 0 && daysUntil <= 30 && (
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Análise Matemática I"
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Abreviatura' : 'Abbreviation'}</Label>
                <Input
                  value={form.abbreviation}
                  onChange={(e) => setForm({ ...form, abbreviation: e.target.value })}
                  placeholder="AM1"
                />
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
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Pavilhão 1"
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Época' : 'Type'}</Label>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as any })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">{language === 'pt' ? 'Normal' : 'Normal'}</SelectItem>
                    <SelectItem value="recurso">{language === 'pt' ? 'Recurso' : 'Resit'}</SelectItem>
                    <SelectItem value="especial">{language === 'pt' ? 'Especial' : 'Special'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={saveExam}>
                {language === 'pt' ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
