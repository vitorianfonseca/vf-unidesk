import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useAcademicEvents, Assignment, Priority, AssignmentStatus } from '@/hooks/useAcademicEvents';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { FileText, Plus, Clock, CheckCircle2, AlertTriangle, Upload, Trash2, Pencil, Calendar } from 'lucide-react';
import { format, differenceInDays, differenceInHours, addDays } from 'date-fns';
import { pt, enUS } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Assignments() {
  const { language } = useLanguage();
  const { 
    assignments, 
    addAssignment, 
    updateAssignment, 
    deleteAssignment: removeAssignment, 
    updateAssignmentProgress, 
    markAssignmentSubmitted 
  } = useAcademicEvents();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [filter, setFilter] = useState<'all' | AssignmentStatus>('all');

  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    dueDate: '',
    priority: 'medium' as Priority,
  });

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'high': return 'bg-destructive/20 text-red-700';
      case 'medium': return 'bg-warning/20 text-amber-700';
      case 'low': return 'bg-success/20 text-green-700';
    }
  };

  const getStatusBadge = (assignment: Assignment) => {
    const daysUntil = differenceInDays(assignment.dueDate, new Date());

    switch (assignment.status) {
      case 'submitted':
        return (
          <Badge className="bg-success/20 text-green-700">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {assignment.grade ? `${assignment.grade}/20` : (language === 'pt' ? 'Entregue' : 'Submitted')}
          </Badge>
        );
      case 'completed':
        return <Badge className="bg-success/20 text-green-700">{language === 'pt' ? 'Concluído' : 'Completed'}</Badge>;
      case 'in_progress':
        return <Badge className="bg-secondary text-foreground">{language === 'pt' ? 'Em Progresso' : 'In Progress'}</Badge>;
      default:
        if (daysUntil < 0) {
          return <Badge className="bg-destructive/20 text-red-700">{language === 'pt' ? 'Atrasado' : 'Overdue'}</Badge>;
        }
        if (daysUntil <= 2) {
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
    // Sort by status first (todo/in_progress before submitted/completed), then by date
    const statusOrder = { todo: 0, in_progress: 1, completed: 2, submitted: 3 };
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    return a.dueDate.getTime() - b.dueDate.getTime();
  });

  const pendingAssignments = assignments.filter(a => a.status === 'todo' || a.status === 'in_progress');
  const urgentAssignments = pendingAssignments.filter(a => differenceInDays(a.dueDate, new Date()) <= 3);

  const openNewAssignment = () => {
    setEditingAssignment(null);
    setForm({ title: '', subject: '', description: '', dueDate: '', priority: 'medium' });
    setIsDialogOpen(true);
  };

  const openEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setForm({
      title: assignment.title,
      subject: assignment.subject,
      description: assignment.description,
      dueDate: format(assignment.dueDate, 'yyyy-MM-dd'),
      priority: assignment.priority,
    });
    setIsDialogOpen(true);
  };

  const saveAssignment = () => {
    if (!form.title || !form.subject || !form.dueDate) return;

    if (editingAssignment) {
      updateAssignment(editingAssignment.id, {
        title: form.title,
        subject: form.subject,
        description: form.description,
        dueDate: new Date(form.dueDate),
        priority: form.priority,
      });
      toast.success(language === 'pt' ? 'Trabalho atualizado' : 'Assignment updated');
    } else {
      addAssignment({
        title: form.title,
        subject: form.subject,
        description: form.description,
        dueDate: new Date(form.dueDate),
        priority: form.priority,
        status: 'todo',
        progress: 0,
        files: [],
      });
      toast.success(language === 'pt' ? 'Trabalho adicionado' : 'Assignment added');
    }
    setIsDialogOpen(false);
  };

  const deleteAssignment = (id: string) => {
    removeAssignment(id);
    toast.success(language === 'pt' ? 'Trabalho removido' : 'Assignment removed');
  };

  const updateProgress = (id: string, progress: number) => {
    updateAssignmentProgress(id, progress);
  };

  const markAsSubmitted = (id: string) => {
    markAssignmentSubmitted(id);
    toast.success(language === 'pt' ? 'Marcado como entregue' : 'Marked as submitted');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Trabalhos' : 'Assignments'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Gestão de trabalhos e entregas' : 'Manage assignments and deliveries'}
            </p>
          </div>
          <Button onClick={openNewAssignment}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Novo Trabalho' : 'New Assignment'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/20">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Pendentes' : 'Pending'}</p>
                <p className="text-2xl font-bold">{pendingAssignments.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/20">
                <AlertTriangle className="h-5 w-5 text-red-700" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Urgentes' : 'Urgent'}</p>
                <p className="text-2xl font-bold">{urgentAssignments.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/20">
                <CheckCircle2 className="h-5 w-5 text-green-700" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{language === 'pt' ? 'Entregues' : 'Submitted'}</p>
                <p className="text-2xl font-bold">{assignments.filter(a => a.status === 'submitted').length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap border-b border-border">
          {(['all', 'todo', 'in_progress', 'completed', 'submitted'] as const).map((f) => (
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
              {f === 'todo' && (language === 'pt' ? 'Por Fazer' : 'To Do')}
              {f === 'in_progress' && (language === 'pt' ? 'Em Progresso' : 'In Progress')}
              {f === 'completed' && (language === 'pt' ? 'Concluídos' : 'Completed')}
              {f === 'submitted' && (language === 'pt' ? 'Entregues' : 'Submitted')}
            </button>
          ))}
        </div>

        {/* Assignments List */}
        <div className="space-y-3">
          {filteredAssignments.map((assignment) => {
            const daysUntil = differenceInDays(assignment.dueDate, new Date());
            const isOverdue = daysUntil < 0 && assignment.status !== 'submitted';
            const isUrgent = daysUntil >= 0 && daysUntil <= 2 && assignment.status !== 'submitted';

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
                        <p className="text-sm text-muted-foreground">{assignment.subject}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(assignment)}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{assignment.description}</p>

                    {/* Due Date & Progress */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {format(assignment.dueDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                        </span>
                        {assignment.files.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Upload className="h-3.5 w-3.5" />
                            {assignment.files.length} {language === 'pt' ? 'ficheiro(s)' : 'file(s)'}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {assignment.status !== 'submitted' && (
                          <Button size="sm" variant="outline" onClick={() => markAsSubmitted(assignment.id)}>
                            <Upload className="h-3.5 w-3.5 mr-1" />
                            {language === 'pt' ? 'Entregar' : 'Submit'}
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => openEditAssignment(assignment)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteAssignment(assignment.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {assignment.status !== 'submitted' && (
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                          <span>{language === 'pt' ? 'Progresso' : 'Progress'}</span>
                          <span>{assignment.progress}%</span>
                        </div>
                        <Progress value={assignment.progress} variant="neutral" className="h-2" />
                        <div className="flex gap-1 mt-2">
                          {[0, 25, 50, 75, 100].map((p) => (
                            <Button
                              key={p}
                              variant={assignment.progress >= p ? 'default' : 'outline'}
                              size="sm"
                              className="h-6 px-2 text-xs"
                              onClick={() => updateProgress(assignment.id, p)}
                            >
                              {p}%
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}

          {filteredAssignments.length === 0 && (
            <Card className="p-8 text-center">
              <FileText className="h-12 w-12 mx-auto text-gray-700 mb-4" />
              <p className="text-muted-foreground">
                {language === 'pt' ? 'Nenhum trabalho encontrado' : 'No assignments found'}
              </p>
            </Card>
          )}
        </div>
      </div>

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
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={language === 'pt' ? 'Projeto Final' : 'Final Project'}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Programação I"
                />
              </div>
              <div className="space-y-2">
                <Label>{language === 'pt' ? 'Prioridade' : 'Priority'}</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as Priority })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{language === 'pt' ? 'Baixa' : 'Low'}</SelectItem>
                    <SelectItem value="medium">{language === 'pt' ? 'Média' : 'Medium'}</SelectItem>
                    <SelectItem value="high">{language === 'pt' ? 'Alta' : 'High'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Data de Entrega' : 'Due Date'}</Label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Descrição' : 'Description'}</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder={language === 'pt' ? 'Descreve o trabalho...' : 'Describe the assignment...'}
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={saveAssignment}>
                {language === 'pt' ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
