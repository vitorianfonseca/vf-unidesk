import { useState, forwardRef, useImperativeHandle } from 'react';
import { Plus, Loader2, GraduationCap, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSubjectGrades, useCreateGrade, useUpdateGrade, useDeleteGrade } from '@/hooks/use-grades';
import type { Grade } from '@/types/subjects';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { GradeSimulator } from './GradeSimulator';
import './modern-notes.css';

interface GradesTabProps {
  subjectId: string;
}

export interface GradesTabRef {
  openNewGrade: () => void;
}

const gradeColor = (normalized: number): string =>
  normalized >= 14 ? 'hsl(var(--primary))' :
  normalized >= 10 ? 'hsl(var(--warning))' :
  'hsl(var(--destructive))';

export const GradesTab = forwardRef<GradesTabRef, GradesTabProps>(function GradesTab({ subjectId }, ref) {
  const { grades, subjectAverage, isLoading: gradesLoading } = useSubjectGrades(subjectId);
  const createGradeMutation = useCreateGrade();
  const updateGradeMutation = useUpdateGrade();
  const deleteGradeMutation = useDeleteGrade();

  const { confirm, confirmDialogJsx } = useConfirmDialog();
  const [showGradeDialog, setShowGradeDialog] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [gradeForm, setGradeForm] = useState({
    name: '',
    grade: '',
    max_grade: '20',
    weight: '',
    date: '',
    notes: '',
  });

  useImperativeHandle(ref, () => ({
    openNewGrade: () => {
      setEditingGrade(null);
      setGradeForm({ name: '', grade: '', max_grade: '20', weight: '', date: '', notes: '' });
      setShowGradeDialog(true);
    },
  }));

  const openNewGrade = () => {
    setEditingGrade(null);
    setGradeForm({ name: '', grade: '', max_grade: '20', weight: '', date: '', notes: '' });
    setShowGradeDialog(true);
  };

  const openEditGrade = (grade: Grade) => {
    setEditingGrade(grade);
    setGradeForm({
      name: grade.name,
      grade: String(grade.grade),
      max_grade: String(grade.max_grade || 20),
      weight: grade.weight ? String(grade.weight) : '',
      date: grade.date || '',
      notes: grade.notes || '',
    });
    setShowGradeDialog(true);
  };

  const handleSaveGrade = async () => {
    if (!gradeForm.name.trim() || !gradeForm.grade) {
      toast.error('Preenche o nome e a nota');
      return;
    }
    const gradeValue = parseFloat(gradeForm.grade.replace(',', '.'));
    const maxValue = gradeForm.max_grade ? parseFloat(gradeForm.max_grade.replace(',', '.')) : 20;
    const weightValue = gradeForm.weight ? parseFloat(gradeForm.weight.replace(',', '.')) : null;
    if (!Number.isFinite(maxValue) || maxValue <= 0) {
      toast.error('A nota máxima tem de ser maior do que 0');
      return;
    }
    if (!Number.isFinite(gradeValue) || gradeValue < 0 || gradeValue > maxValue) {
      toast.error('A nota tem de ser um número entre 0 e a nota máxima');
      return;
    }
    if (weightValue !== null && (!Number.isFinite(weightValue) || weightValue <= 0 || weightValue > 100)) {
      toast.error('O peso tem de estar entre 1 e 100');
      return;
    }

    try {
      const gradeData = {
        subject_id: subjectId || null,
        name: gradeForm.name.trim(),
        grade: gradeValue,
        max_grade: maxValue,
        weight: weightValue,
        date: gradeForm.date || null,
        notes: gradeForm.notes.trim() || null,
      };
      if (editingGrade) {
        await updateGradeMutation.mutateAsync({ id: editingGrade.id, updates: gradeData });
        toast.success('Avaliação atualizada');
      } else {
        await createGradeMutation.mutateAsync(gradeData);
        toast.success('Avaliação adicionada');
      }
      setShowGradeDialog(false);
    } catch {
      toast.error('Erro ao guardar avaliação');
    }
  };

  const handleDeleteGrade = async (gradeId: string) => {
    const confirmed = await confirm({
      title: 'Eliminar avaliação',
      description: 'Tens a certeza que queres eliminar esta avaliação?',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteGradeMutation.mutateAsync(gradeId);
      toast.success('Avaliação eliminada');
    } catch {
      toast.error('Erro ao eliminar avaliação');
    }
  };

  if (gradesLoading) {
    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 overflow-auto p-6">
        {grades.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center max-w-sm mx-auto modern-empty-state">
            <div className="modern-empty-editor-icon mb-5">
              <div className="w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto modern-empty-icon">
                <GraduationCap className="h-10 w-10 text-muted-foreground/30" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground/80 mb-2">Sem avaliações</h3>
            <p className="text-sm text-muted-foreground mb-6">Regista as tuas notas de testes, trabalhos e exames para acompanhar o teu progresso.</p>
            <Button onClick={openNewGrade} className="modern-create-btn">
              <Plus className="h-4 w-4 mr-2" /> Adicionar avaliação
            </Button>
          </div>
        ) : (
          <>
            {/* Summary Header */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Average Card */}
              <div className="col-span-1 md:col-span-2 p-5 rounded-xl border border-border bg-card modern-grade-summary hover:shadow-soft transition-shadow duration-300">
                <div className="flex items-center gap-6">
                  <div className="relative shrink-0">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--secondary))" strokeWidth="8" />
                      <circle
                        cx="50" cy="50" r="42" fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${((subjectAverage || 0) / 20) * 264} 264`}
                        stroke={gradeColor(subjectAverage || 0)}
                        className="transition-all duration-700 modern-grade-circle"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-foreground">
                        {subjectAverage !== null ? subjectAverage.toFixed(1) : '—'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Média da Cadeira</p>
                    <p className="text-lg font-semibold text-foreground">
                      {subjectAverage !== null
                        ? subjectAverage >= 10 ? 'Aprovado' : 'Reprovado'
                        : 'Sem dados'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {grades.length} {grades.length === 1 ? 'avaliação' : 'avaliações'} registadas
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col justify-center gap-3 modern-grade-summary hover:shadow-soft transition-shadow duration-300" style={{ animationDelay: '100ms' }}>
                <div>
                  <p className="text-xs text-muted-foreground">Melhor nota</p>
                  <p
                    className="text-xl font-bold"
                    style={{ color: 'hsl(var(--primary))' }}
                  >
                    {Math.max(...grades.map(g => (g.grade / (g.max_grade || 20)) * 20)).toFixed(1)}
                  </p>
                </div>
                <div className="h-px bg-border" />
                <div>
                  <p className="text-xs text-muted-foreground">Pior nota</p>
                  <p
                    className="text-xl font-bold"
                    style={{ color: gradeColor(Math.min(...grades.map(g => (g.grade / (g.max_grade || 20)) * 20))) }}
                  >
                    {Math.min(...grades.map(g => (g.grade / (g.max_grade || 20)) * 20)).toFixed(1)}
                  </p>
                </div>
              </div>
            </div>

            {/* Quanto preciso no que falta? */}
            <div className="mb-6">
              <GradeSimulator grades={grades} language="pt" />
            </div>

            {/* Grade Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {grades.map((grade, index) => {
                const normalizedGrade = (grade.grade / (grade.max_grade || 20)) * 20;
                const percentage = (grade.grade / (grade.max_grade || 20)) * 100;
                const borderColor = gradeColor(normalizedGrade);
                const progressColor = gradeColor(normalizedGrade);

                return (
                  <div
                    key={grade.id}
                    className={cn(
                      "p-4 rounded-xl border border-border border-l-[3px] bg-card hover:bg-secondary/20 transition-all duration-200 group modern-grade-card hover:-translate-y-0.5 hover:shadow-soft"
                    )}
                    style={{ borderLeftColor: borderColor, animationDelay: `${index * 60}ms` }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{grade.name}</h3>
                          {grade.weight && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                              {grade.weight}%
                            </span>
                          )}
                        </div>
                        {grade.date && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(grade.date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-foreground tabular-nums">
                          {grade.grade}
                        </span>
                        <span className="text-sm text-muted-foreground">/{grade.max_grade || 20}</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditGrade(grade)}>
                              <Edit className="h-4 w-4 mr-2" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeleteGrade(grade.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full modern-grade-progress transition-all duration-500"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: progressColor,
                        }}
                      />
                    </div>
                    {grade.notes && (
                      <p className="text-xs text-muted-foreground mt-2 truncate">{grade.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {confirmDialogJsx}

      {/* Grade dialog */}
      <Dialog open={showGradeDialog} onOpenChange={setShowGradeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGrade ? 'Editar Avaliação' : 'Nova Avaliação'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Nome da avaliação *</Label>
              <Input
                value={gradeForm.name}
                onChange={(e) => setGradeForm({ ...gradeForm, name: e.target.value })}
                placeholder="Ex: Teste 1, Trabalho Final, Exame"
                autoFocus
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Nota obtida *</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                  placeholder="Ex: 15.5"
                />
              </div>
              <div>
                <Label>Nota máxima</Label>
                <Input
                  type="number"
                  step="1"
                  min="1"
                  value={gradeForm.max_grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, max_grade: e.target.value })}
                  placeholder="Ex: 20"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Peso na média (%)</Label>
                <Input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  value={gradeForm.weight}
                  onChange={(e) => setGradeForm({ ...gradeForm, weight: e.target.value })}
                  placeholder="Ex: 40"
                />
              </div>
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={gradeForm.date}
                  onChange={(e) => setGradeForm({ ...gradeForm, date: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label>Notas/Observações</Label>
              <Input
                value={gradeForm.notes}
                onChange={(e) => setGradeForm({ ...gradeForm, notes: e.target.value })}
                placeholder="Observações opcionais"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowGradeDialog(false)}>Cancelar</Button>
              <Button onClick={handleSaveGrade}>
                {editingGrade ? 'Guardar' : 'Adicionar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
});
