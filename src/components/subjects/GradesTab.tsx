import { Figures } from "@/components/editorial/Figures";
import { Quiet, SectionLabel } from "@/components/editorial/Quiet";
import { useState, forwardRef, useImperativeHandle } from 'react';
import { Plus, Loader2, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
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
import { toast } from 'sonner';
import { GradeSimulator } from './GradeSimulator';
import './modern-notes.css';

interface GradesTabProps {
  subjectId: string;
}

export interface GradesTabRef {
  openNewGrade: () => void;
}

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
      <div className="flex-1 overflow-auto">
        <div className="page-in mx-auto w-full max-w-[1100px] px-6 pb-16 pt-10 md:px-12">
        {grades.length === 0 ? (
          <Quiet
            title="Ainda sem avaliações."
            body="Regista as notas de testes, trabalhos e exames. A média da cadeira faz-se sozinha, com o peso de cada uma."
          >
            <button type="button" className="link-line text-[15px]" onClick={openNewGrade}><Plus className="h-4 w-4" />Adicionar avaliação</button>
          </Quiet>
        ) : (
          <>
            <Figures
              className="md:!grid-cols-3"
              items={[
                {
                  label: 'Média da cadeira',
                  value: subjectAverage,
                  decimals: 1,
                  unit: 'em 20',
                  note: `${subjectAverage !== null && subjectAverage < 10 ? 'Abaixo de 10' : 'Acima de 10'} · ${grades.length} ${grades.length === 1 ? 'avaliação' : 'avaliações'}`,
                },
                { label: 'Melhor nota', value: Math.max(...grades.map(g => (g.grade / (g.max_grade || 20)) * 20)), decimals: 1 },
                { label: 'Pior nota', value: Math.min(...grades.map(g => (g.grade / (g.max_grade || 20)) * 20)), decimals: 1 },
              ]}
            />

            <div className="mt-12">
              <GradeSimulator grades={grades} language="pt" />
            </div>

            <section className="mt-12">
              <SectionLabel>Avaliações</SectionLabel>
              <ul>
                {grades.map((grade) => {
                  const percentage = (grade.grade / (grade.max_grade || 20)) * 100;
                  const meta = [
                    grade.date ? new Date(grade.date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
                    grade.weight ? `vale ${grade.weight}%` : null,
                    grade.notes || null,
                  ].filter(Boolean).join(' · ');
                  return (
                    <li key={grade.id} className="group grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-5 border-b hair py-4 transition-[padding] duration-300 ease-out hover:pl-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto]">
                      <div className="min-w-0">
                        <h3 className="truncate text-[17px] font-medium text-[hsl(var(--ink))]">{grade.name}</h3>
                        {meta && <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{meta}</p>}
                      </div>
                      <span className="relative hidden h-px bg-[hsl(var(--ink)/0.18)] md:block" aria-hidden>
                        <i className="absolute left-1/2 top-[-5px] h-[11px] w-px bg-[hsl(var(--ink)/0.35)]" />
                        <i className="bar-grow absolute left-0 top-[-2px] block h-[5px] bg-primary" style={{ width: `${Math.min(percentage, 100)}%` }} />
                      </span>
                      <p className="text-right">
                        <span className="t-num text-[34px]">{String(grade.grade).replace('.', ',')}</span>
                        <span className="ml-1 text-[13px] text-muted-foreground">/ {grade.max_grade || 20}</span>
                      </p>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" aria-label="Mais ações" className="h-8 w-8 p-0 text-muted-foreground">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEditGrade(grade)}>
                            <Edit className="h-4 w-4 mr-2" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteGrade(grade.id)}>
                            <Trash2 className="h-4 w-4 mr-2" /> Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}
        </div>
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
