import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { assignmentSchema } from '@/schemas/assignments.schema';
import type { z } from 'zod';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useAssignments, useCreateAssignment, useUpdateAssignment, useDeleteAssignment, useUpdateAssignmentStatus } from '@/hooks/use-assignments';
import { useSubjects } from '@/hooks/use-subjects';
import type { Assignment, AssignmentStatus, Priority } from '@/types/subjects';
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
import { FileText, Plus, Clock, CheckCircle2, AlertTriangle, Upload, Trash2, Pencil, Calendar, Loader2 } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';

type AssignmentFormData = z.infer<typeof assignmentSchema>;

export default function Assignments() {
  const { language } = useLanguage();
  const { assignments, isLoading } = useAssignments();
  const { subjects = [] } = useSubjects();
  const createAssignmentMutation = useCreateAssignment();
  const updateAssignmentMutation = useUpdateAssignment();
  const deleteAssignmentMutation = useDeleteAssignment();
  const updateStatusMutation = useUpdateAssignmentStatus();

  const { confirm, confirmDialogJsx } = useConfirmDialog();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [filter, setFilter] = useState<'all' | AssignmentStatus>('all');
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const form = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: '',
      subject_id: '',
      description: '',
      due_date: '',
      priority: 'medium',
    },
  });

  // Helper to get subject info
  const getSubject = (subjectId: string | null) => {
    return subjects.find(s => s.id === subjectId);
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'high': return 'bg-destructive/20 text-red-700';
      case 'medium': return 'bg-warning/20 text-amber-700';
      case 'low': return 'bg-success/20 text-green-700';
    }
  };

  const getStatusBadge = (assignment: Assignment) => {
    const dueDate = assignment.due_date ? parseISO(assignment.due_date) : null;
    const daysUntil = dueDate ? differenceInDays(dueDate, new Date()) : null;

    switch (assignment.status) {
      case 'completed':
        return (
          <Badge className="bg-success/20 text-green-700">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {assignment.grade ? `${assignment.grade}/${assignment.max_grade || 20}` : (language === 'pt' ? 'Concluído' : 'Completed')}
          </Badge>
        );
      case 'in_progress':
        return <Badge className="bg-secondary text-foreground">{language === 'pt' ? 'Em Progresso' : 'In Progress'}</Badge>;
      default:
        if (daysUntil !== null && daysUntil < 0) {
          return <Badge className="bg-destructive/20 text-red-700">{language === 'pt' ? 'Atrasado' : 'Overdue'}</Badge>;
        }
        if (daysUntil !== null && daysUntil <= 2) {
          return (
            <Badge className="bg-destructive/20 text-red-700 animate-pulse">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {daysUntil === 0 ? (language === 'pt' ? 'Hoje!' : 'Today!') : `${daysUntil}d`}
            </Badge>
          );
        }
        return <Badge variant="outline">{language === 'pt' ? 'Por Fazer' : 'To Do'}</Badge>;
    }
  };

  const filteredAssignments = assignments.filter(a => {
    if (filter === 'all') return true;
    return a.status === filter;
  }).sort((a, b) => {
    // Sort by status first (pending/in_progress before completed), then by date
    const statusOrder = { pending: 0, in_progress: 1, completed: 2 };
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    const dateA = a.due_date ? new Date(a.due_date).getTime() : Infinity;
    const dateB = b.due_date ? new Date(b.due_date).getTime() : Infinity;
    return dateA - dateB;
  });

  const pendingAssignments = assignments.filter(a => a.status === 'pending' || a.status === 'in_progress');
  const urgentAssignments = pendingAssignments.filter(a => {
    if (!a.due_date) return false;
    return differenceInDays(parseISO(a.due_date), new Date()) <= 3;
  });

  const openNewAssignment = () => {
    setEditingAssignment(null);
    form.reset({ title: '', subject_id: '', description: '', due_date: '', priority: 'medium' });
    setIsDialogOpen(true);
  };

  const openEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    form.reset({
      title: assignment.title,
      subject_id: assignment.subject_id || '',
      description: assignment.description || '',
      due_date: assignment.due_date ? format(parseISO(assignment.due_date), 'yyyy-MM-dd') : '',
      priority: assignment.priority,
    });
    setIsDialogOpen(true);
  };

  const saveAssignment = form.handleSubmit(async (data) => {
    const assignmentData = {
      title: data.title,
      subject_id: data.subject_id || null,
      description: data.description || null,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
      priority: data.priority,
      status: 'pending' as AssignmentStatus,
      grade: null,
      max_grade: null,
    };

    try {
      if (editingAssignment) {
        await updateAssignmentMutation.mutateAsync({ id: editingAssignment.id, updates: assignmentData });
        toast.success(language === 'pt' ? 'Trabalho atualizado' : 'Assignment updated');
      } else {
        await createAssignmentMutation.mutateAsync(assignmentData);
        toast.success(language === 'pt' ? 'Trabalho adicionado' : 'Assignment added');
      }
      form.reset();
      setIsDialogOpen(false);
    } catch (error) {
      logger.error('Error saving assignment', error);
      toast.error(language === 'pt' ? 'Erro ao guardar trabalho' : 'Error saving assignment');
    }
  });

  const deleteAssignment = async (id: string) => {
    const confirmed = await confirm({
      title: language === 'pt' ? 'Eliminar trabalho' : 'Delete assignment',
      description: language === 'pt'
        ? 'Tens a certeza que queres eliminar este trabalho? Esta ação não pode ser revertida.'
        : 'Are you sure you want to delete this assignment? This action cannot be undone.',
      confirmLabel: language === 'pt' ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteAssignmentMutation.mutateAsync(id);
      toast.success(language === 'pt' ? 'Trabalho removido' : 'Assignment removed');
    } catch (error) {
      logger.error('Error deleting assignment', error);
      toast.error(language === 'pt' ? 'Erro ao remover trabalho' : 'Error removing assignment');
    }
  };

  const updateStatus = async (id: string, status: AssignmentStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id, status });
      toast.success(language === 'pt' ? 'Estado atualizado' : 'Status updated');
    } catch (error) {
      logger.error('Error updating status', error);
      toast.error(language === 'pt' ? 'Erro ao atualizar estado' : 'Error updating status');
    }
  };

  const markAsCompleted = async (id: string) => {
    await updateStatus(id, 'completed');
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
            <p className="text-muted-foreground mb-1 text-sm">{language === 'pt' ? 'As tuas entregas e prazos' : 'Your deliveries and deadlines'}</p>
            <h1 className="text-2xl font-semibold text-foreground mb-3">{language === 'pt' ? 'Trabalhos' : 'Assignments'}</h1>
            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
              {language === 'pt'
                ? 'Gere os teus trabalhos e entregas, acompanha os prazos e mantém o controlo do que está por fazer.'
                : 'Manage your assignments and deliveries, track deadlines and keep control of what is left to do.'}
            </p>
          </div>
          <Button onClick={openNewAssignment} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Novo Trabalho' : 'New Assignment'}
          </Button>
        </div>
      </section>
      <div className="space-y-6 animate-fade-in">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: language === 'pt' ? 'Pendentes' : 'Pending',
              value: pendingAssignments.length,
              icon: Clock,
              color: 'hsl(var(--warning))',
            },
            {
              label: language === 'pt' ? 'Urgentes' : 'Urgent',
              value: urgentAssignments.length,
              icon: AlertTriangle,
              color: 'hsl(var(--destructive))',
            },
            {
              label: language === 'pt' ? 'Concluídos' : 'Completed',
              value: assignments.filter(a => a.status === 'completed').length,
              icon: CheckCircle2,
              color: 'hsl(var(--success))',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.label}
                className="px-4 py-2 overflow-hidden transition-all duration-200 hover:shadow-md"
                style={{ borderLeft: `3px solid ${stat.color}` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <p className="text-xl font-semibold tabular-nums">{stat.value}</p>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                  </div>
                  <Icon className="h-4 w-4 text-muted-foreground/40" />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap border-b border-border">
          {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
            <button
              key={f}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-all",
                filter === f
                  ? "text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setFilter(f)}
            >
              {f === 'all' && (language === 'pt' ? 'Todos' : 'All')}
              {f === 'pending' && (language === 'pt' ? 'Por Fazer' : 'To Do')}
              {f === 'in_progress' && (language === 'pt' ? 'Em Progresso' : 'In Progress')}
              {f === 'completed' && (language === 'pt' ? 'Concluídos' : 'Completed')}
            </button>
          ))}
        </div>

        {/* Assignments List */}
        <div className="space-y-3">
          {filteredAssignments.map((assignment) => {
            const dueDate = assignment.due_date ? parseISO(assignment.due_date) : null;
            const daysUntil = dueDate ? differenceInDays(dueDate, new Date()) : null;
            const subject = getSubject(assignment.subject_id);

            return (
              <Card
                key={assignment.id}
                className="p-4 transition-all hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{assignment.title}</h3>
                          <Badge className={getPriorityColor(assignment.priority)} variant="secondary">
                            {assignment.priority === 'high' && (language === 'pt' ? 'Alta' : 'High')}
                            {assignment.priority === 'medium' && (language === 'pt' ? 'Média' : 'Medium')}
                            {assignment.priority === 'low' && (language === 'pt' ? 'Baixa' : 'Low')}
                          </Badge>
                        </div>
                        {subject && (
                          <p className="text-sm text-muted-foreground">{subject.name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(assignment)}
                      </div>
                    </div>

                    {assignment.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{assignment.description}</p>
                    )}

                    {/* Due Date & Actions */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {dueDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {format(dueDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        {assignment.status !== 'completed' && (
                          <>
                            {assignment.status === 'pending' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateStatus(assignment.id, 'in_progress')}
                                className="hidden sm:flex"
                              >
                                {language === 'pt' ? 'Iniciar' : 'Start'}
                              </Button>
                            )}
                            <Button size="sm" variant="outline" onClick={() => markAsCompleted(assignment.id)} className="hidden sm:flex">
                              <Upload className="h-3.5 w-3.5 mr-1" />
                              {language === 'pt' ? 'Concluir' : 'Complete'}
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => markAsCompleted(assignment.id)} className="sm:hidden">
                              <Upload className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => openEditAssignment(assignment)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteAssignment(assignment.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}

          {filteredAssignments.length === 0 && (
            <Card className="p-8 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {language === 'pt' ? 'Nenhum trabalho encontrado' : 'No assignments found'}
              </p>
            </Card>
          )}
        </div>
      </div>

      {confirmDialogJsx}

      {/* Add/Edit Assignment Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAssignment
                ? (language === 'pt' ? 'Editar Trabalho' : 'Edit Assignment')
                : (language === 'pt' ? 'Novo Trabalho' : 'New Assignment')
              }
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Título' : 'Title'}</Label>
              <Input
                {...form.register('title')}
                placeholder={language === 'pt' ? 'Projeto Final' : 'Final Project'}
              />
              {form.formState.errors.title && (
                <p className="text-destructive text-sm">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                <Select
                  value={form.watch('subject_id')}
                  onValueChange={(v) => form.setValue('subject_id', v)}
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
                {form.formState.errors.subject_id && (
                  <p className="text-destructive text-sm">{form.formState.errors.subject_id.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Prioridade' : 'Priority'}</Label>
                <Select value={form.watch('priority')} onValueChange={(v) => form.setValue('priority', v as Priority)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{language === 'pt' ? 'Baixa' : 'Low'}</SelectItem>
                    <SelectItem value="medium">{language === 'pt' ? 'Média' : 'Medium'}</SelectItem>
                    <SelectItem value="high">{language === 'pt' ? 'Alta' : 'High'}</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.priority && (
                  <p className="text-destructive text-sm">{form.formState.errors.priority.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Data de Entrega' : 'Due Date'}</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !form.watch('due_date') && 'text-muted-foreground'
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {form.watch('due_date')
                      ? format(parseISO(form.watch('due_date')), 'PPP', { locale: language === 'pt' ? pt : enUS })
                      : (language === 'pt' ? 'Selecionar data' : 'Pick a date')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarUI
                    mode="single"
                    selected={form.watch('due_date') ? parseISO(form.watch('due_date')) : undefined}
                    onSelect={(date) => {
                      form.setValue('due_date', date ? format(date, 'yyyy-MM-dd') : '', { shouldValidate: true });
                      setDatePickerOpen(false);
                    }}
                    locale={language === 'pt' ? pt : enUS}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {form.formState.errors.due_date && (
                <p className="text-destructive text-sm">{form.formState.errors.due_date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Descrição' : 'Description'}</Label>
              <Textarea
                {...form.register('description')}
                placeholder={language === 'pt' ? 'Descreve o trabalho...' : 'Describe the assignment...'}
                rows={3}
              />
              {form.formState.errors.description && (
                <p className="text-destructive text-sm">{form.formState.errors.description.message}</p>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={saveAssignment} disabled={createAssignmentMutation.isPending || updateAssignmentMutation.isPending}>
                {(createAssignmentMutation.isPending || updateAssignmentMutation.isPending) && (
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
