import { useState, useMemo, useEffect } from 'react';
import { PageHero } from '@/components/editorial/PageHero';
import { Figures } from '@/components/editorial/Figures';
import { Quiet, SectionLabel } from '@/components/editorial/Quiet';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useGrades, useCreateGrade, useUpdateGrade, useDeleteGrade } from '@/hooks/use-grades';
import { useSubjects } from '@/hooks/use-subjects';
import { useExams } from '@/hooks/use-exams';
import { useAssignments } from '@/hooks/use-assignments';
import { gradesService } from '@/services/grades.service';
import type { Grade } from '@/types/subjects';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Plus, MoreHorizontal, Edit, Trash2, Loader2, Link2,
} from 'lucide-react';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const normalize = (g: Grade) => (g.grade / (g.max_grade || 20)) * 20;

const gradeLabel = (n: number, lang: string) => {
  if (n >= 16) return lang === 'pt' ? 'Excelente' : 'Excellent';
  if (n >= 14) return lang === 'pt' ? 'Bom' : 'Good';
  if (n >= 10) return lang === 'pt' ? 'Suficiente' : 'Pass';
  return lang === 'pt' ? 'Reprovado' : 'Fail';
};

const TOTAL_ECTS = 180;

// ─── Grade Dialog ─────────────────────────────────────────────────────────────

type FormState = {
  name: string; grade: string; max_grade: string;
  weight: string; date: string; notes: string; subject_id: string;
};

const emptyForm = (): FormState => ({
  name: '', grade: '', max_grade: '20', weight: '', date: '', notes: '', subject_id: 'none',
});

const formFromGrade = (g: Grade): FormState => ({
  name: g.name,
  grade: String(g.grade),
  max_grade: String(g.max_grade ?? 20),
  weight: g.weight != null ? String(g.weight) : '',
  date: g.date ?? '',
  notes: g.notes ?? '',
  subject_id: g.subject_id ?? 'none',
});

interface GradeDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: Grade | null;
  subjects: { id: string; name: string; abbreviation?: string | null }[];
  exams: { id: string; title: string; date: string; subject_id: string | null }[];
  assignments: { id: string; title: string; due_date: string | null; subject_id: string | null }[];
  onCreate: (data: Omit<Grade, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => Promise<void>;
  onUpdate: (id: string, data: Partial<Grade>) => Promise<void>;
  language: string;
}

function GradeDialog({ open, onOpenChange, editing, subjects, exams, assignments, onCreate, onUpdate, language }: GradeDialogProps) {
  const pt = language === 'pt';
  const [form, setForm] = useState<FormState>(editing ? formFromGrade(editing) : emptyForm());
  const [importSource, setImportSource] = useState<string>('none');

  useEffect(() => {
    if (open) {
      setForm(editing ? formFromGrade(editing) : emptyForm());
      setImportSource('none');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleImport = (value: string) => {
    setImportSource(value);
    if (value === 'none') return;
    if (value.startsWith('exam:')) {
      const exam = exams.find(e => e.id === value.replace('exam:', ''));
      if (exam) setForm(prev => ({
        ...prev,
        name: exam.title,
        date: exam.date ? format(parseISO(exam.date), 'yyyy-MM-dd') : '',
        subject_id: exam.subject_id ?? 'none',
      }));
    } else if (value.startsWith('assign:')) {
      const a = assignments.find(x => x.id === value.replace('assign:', ''));
      if (a) setForm(prev => ({
        ...prev,
        name: a.title,
        date: a.due_date ? format(parseISO(a.due_date), 'yyyy-MM-dd') : '',
        subject_id: a.subject_id ?? 'none',
      }));
    }
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.grade) {
      toast.error(pt ? 'Preenche o nome e a nota' : 'Fill in name and grade');
      return;
    }
    const data = {
      subject_id: form.subject_id && form.subject_id !== 'none' ? form.subject_id : null,
      name: form.name.trim(),
      grade: parseFloat(form.grade),
      max_grade: parseFloat(form.max_grade) || 20,
      weight: form.weight ? parseFloat(form.weight) : null,
      date: form.date || null,
      notes: form.notes.trim() || null,
    };
    try {
      if (editing) {
        await onUpdate(editing.id, data);
        toast.success(pt ? 'Avaliação atualizada' : 'Evaluation updated');
      } else {
        await onCreate(data);
        toast.success(pt ? 'Avaliação adicionada' : 'Evaluation added');
      }
      onOpenChange(false);
    } catch {
      toast.error(pt ? 'Erro ao guardar' : 'Error saving');
    }
  };

  const hasImportOptions = !editing && (exams.length > 0 || assignments.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing
              ? (pt ? 'Editar Avaliação' : 'Edit Evaluation')
              : (pt ? 'Nova Avaliação' : 'New Evaluation')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">

          {hasImportOptions && (
            <div className="p-3 rounded-xl bg-secondary/40 border border-border/40 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                <Link2 className="h-3 w-3" />
                {pt ? 'Importar de exame ou trabalho' : 'Import from exam or assignment'}
              </div>
              <Select value={importSource} onValueChange={handleImport}>
                <SelectTrigger className="bg-card h-9 text-sm">
                  <SelectValue placeholder={pt ? 'Escolher…' : 'Choose…'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{pt ? 'Sem ligação' : 'No link'}</SelectItem>
                  {exams.length > 0 && (
                    <>
                      <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                        {pt ? 'Exames' : 'Exams'}
                      </div>
                      {exams.map(e => (
                        <SelectItem key={e.id} value={`exam:${e.id}`}>
                          {e.title}{e.date ? ` · ${format(parseISO(e.date), 'dd/MM/yy')}` : ''}
                        </SelectItem>
                      ))}
                    </>
                  )}
                  {assignments.length > 0 && (
                    <>
                      <div className="px-2 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                        {pt ? 'Trabalhos' : 'Assignments'}
                      </div>
                      {assignments.map(a => (
                        <SelectItem key={a.id} value={`assign:${a.id}`}>
                          {a.title}{a.due_date ? ` · ${format(parseISO(a.due_date), 'dd/MM/yy')}` : ''}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
              {importSource !== 'none' && (
                <p className="text-xs text-muted-foreground">
                  {pt ? 'Nome e data pré-preenchidos. Podes editar abaixo.' : 'Name and date pre-filled. You can edit below.'}
                </p>
              )}
            </div>
          )}

          <div>
            <Label>{pt ? 'Nome da avaliação' : 'Evaluation name'} *</Label>
            <Input value={form.name} onChange={set('name')}
              placeholder={pt ? 'Ex: Teste 1, Trabalho Final' : 'Ex: Midterm, Final Project'} autoFocus />
          </div>
          <div>
            <Label>{pt ? 'Cadeira' : 'Subject'}</Label>
            <Select value={form.subject_id || 'none'} onValueChange={v => setForm(prev => ({ ...prev, subject_id: v }))}>
              <SelectTrigger><SelectValue placeholder={pt ? 'Sem cadeira' : 'No subject'} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{pt ? 'Sem cadeira' : 'No subject'}</SelectItem>
                {subjects.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.abbreviation || s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{pt ? 'Nota obtida' : 'Grade obtained'} *</Label>
              <Input type="number" step="0.1" min="0" value={form.grade} onChange={set('grade')} placeholder="Ex: 15.5" />
            </div>
            <div>
              <Label>{pt ? 'Nota máxima' : 'Max grade'}</Label>
              <Input type="number" step="1" min="1" value={form.max_grade} onChange={set('max_grade')} placeholder="20" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{pt ? 'Peso (%)' : 'Weight (%)'}</Label>
              <Input type="number" step="1" min="0" max="100" value={form.weight} onChange={set('weight')} placeholder="Ex: 40" />
            </div>
            <div>
              <Label>{pt ? 'Data' : 'Date'}</Label>
              <Input type="date" value={form.date} onChange={set('date')} />
            </div>
          </div>
          <div>
            <Label>{pt ? 'Observações' : 'Notes'}</Label>
            <Input value={form.notes} onChange={set('notes')} placeholder={pt ? 'Observações opcionais' : 'Optional notes'} />
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>{pt ? 'Cancelar' : 'Cancel'}</Button>
            <Button onClick={handleSave}>{editing ? (pt ? 'Guardar' : 'Save') : (pt ? 'Adicionar' : 'Add')}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Grades() {
  const { language } = useLanguage();
  const pt = language === 'pt';

  const { grades, isLoading, overallAverage } = useGrades();
  const { subjects = [] } = useSubjects();
  const { exams = [] } = useExams();
  const { assignments = [] } = useAssignments();
  const createMutation = useCreateGrade();
  const updateMutation = useUpdateGrade();
  const deleteMutation = useDeleteGrade();
  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'grade'>('date');

  // ── Computed ─────────────────────────────────────────────────────────────────

  const gradesBySubject = useMemo(() =>
    grades.reduce<Record<string, Grade[]>>((acc, g) => {
      const key = g.subject_id ?? 'none';
      (acc[key] ??= []).push(g);
      return acc;
    }, {}), [grades]);

  const subjectAvgs = useMemo(() =>
    subjects
      .filter(s => gradesBySubject[s.id]?.length)
      .map(s => ({
        id: s.id,
        name: s.abbreviation || s.name,
        avg: gradesService.calculateWeightedAverage(gradesBySubject[s.id]) ?? 0,
      }))
      .sort((a, b) => b.avg - a.avg),
    [subjects, gradesBySubject]);

  const subjectsWithGrades = useMemo(
    () => new Set(grades.filter(g => g.subject_id).map(g => g.subject_id!)),
    [grades]);

  const totalEcts = useMemo(
    () => subjects.filter(s => subjectsWithGrades.has(s.id)).reduce((acc, s) => acc + (s.credits || 0), 0),
    [subjects, subjectsWithGrades]);

  const excellent = grades.filter(g => normalize(g) >= 16).length;
  const failed    = grades.filter(g => normalize(g) < 10).length;

  const filteredGrades = useMemo(() => {
    const list = filterSubject === 'all' ? grades : grades.filter(g => g.subject_id === filterSubject);
    return [...list].sort((a, b) =>
      sortBy === 'grade' ? normalize(b) - normalize(a) : (b.date ?? '').localeCompare(a.date ?? ''));
  }, [grades, filterSubject, sortBy]);

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const openAdd  = () => { setEditingGrade(null); setDialogOpen(true); };
  const openEdit = (g: Grade) => { setEditingGrade(g); setDialogOpen(true); };

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: pt ? 'Eliminar avaliação' : 'Delete evaluation',
      description: pt ? 'Esta ação não pode ser revertida.' : 'This action cannot be undone.',
      confirmLabel: pt ? 'Eliminar' : 'Delete',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(pt ? 'Avaliação eliminada' : 'Evaluation deleted');
    } catch {
      toast.error(pt ? 'Erro ao eliminar' : 'Error deleting');
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const num = (n: number) => n.toFixed(1).replace('.', ',');
  const below = subjectAvgs.filter(x => x.avg < 10);

  return (
    <DashboardLayout>
      <PageHero
        heavy={pt ? 'As tuas' : 'Your'}
        thin={pt ? 'Notas' : 'Grades'}
        script={pt ? 'média' : 'average'}
        meta={
          grades.length === 0
            ? (pt ? 'Regista as avaliações e vê a média a formar-se.' : 'Record your evaluations and watch the average take shape.')
            : below.length === 0
              ? (pt ? 'Todas as cadeiras com nota estão acima de 10.' : 'Every graded subject is above 10.')
              : (pt ? `Abaixo de 10: ${below.map(x => x.name).join(', ')}.` : `Below 10: ${below.map(x => x.name).join(', ')}.`)
        }
        actions={
          <Button onClick={openAdd} size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            {pt ? 'Adicionar avaliação' : 'Add evaluation'}
          </Button>
        }
      />

      {grades.length === 0 ? (
        <Quiet
          title={pt ? 'Ainda sem avaliações.' : 'No evaluations yet.'}
          body={pt ? 'Cada nota que registares entra na média da cadeira e na média geral, com o peso que lhe deres.' : 'Every grade you record counts towards the subject and overall averages, with the weight you give it.'}
          className="border-t hair"
        >
          <button type="button" className="link-line text-[15px]" onClick={openAdd}><Plus className="h-4 w-4" />{pt ? 'Adicionar a primeira avaliação' : 'Add the first evaluation'}</button>
        </Quiet>
      ) : (
        <>
          <Figures
            items={[
              { label: pt ? 'Média geral' : 'Overall average', value: overallAverage ?? null, decimals: 1, unit: pt ? 'em 20' : 'of 20' },
              { label: pt ? 'Avaliações' : 'Evaluations', value: grades.length, note: pt ? `${excellent} com 16 ou mais · ${failed} abaixo de 10` : `${excellent} at 16 or above · ${failed} below 10` },
              { label: pt ? 'Cadeiras com nota' : 'Graded subjects', value: subjectsWithGrades.size, note: pt ? `de ${subjects.length}` : `of ${subjects.length}` },
              { label: 'ECTS', value: totalEcts, unit: `/ ${TOTAL_ECTS}`, note: `${Math.round((totalEcts / TOTAL_ECTS) * 100)}% ${pt ? 'do curso' : 'of the degree'}` },
            ]}
          />

          {subjectAvgs.length > 0 && (
            <section className="mt-14">
              <SectionLabel>{pt ? 'Média por cadeira' : 'Average per subject'}</SectionLabel>
              <ul>
                {subjectAvgs.map((x) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => setFilterSubject(filterSubject === x.id ? 'all' : x.id)}
                      aria-pressed={filterSubject === x.id}
                      className="group grid w-full grid-cols-[72px_minmax(0,1fr)_88px] items-center gap-5 border-b hair py-3.5 text-left sm:grid-cols-[110px_minmax(0,1fr)_110px]"
                    >
                      <span className={cn("t-thin text-[30px] transition-colors sm:text-[38px]", filterSubject !== 'all' && filterSubject !== x.id && "opacity-35")}>{x.name}</span>
                      <span className="relative block h-px bg-[hsl(var(--ink)/0.18)]">
                        {/* O 10 fica marcado na régua. */}
                        <i aria-hidden className="absolute left-1/2 top-[-5px] h-[11px] w-px bg-[hsl(var(--ink)/0.35)]" />
                        <i aria-hidden className="bar-grow absolute left-0 top-[-2px] block h-[5px] origin-left bg-primary" style={{ width: `${Math.min((x.avg / 20) * 100, 100)}%` }} />
                      </span>
                      <span className="text-right">
                        <span className="t-num text-[34px] sm:text-[42px]">{num(x.avg)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-muted-foreground">{pt ? 'O traço a meio marca o 10. Carrega numa cadeira para ver só as avaliações dela.' : 'The tick in the middle marks 10. Pick a subject to see only its evaluations.'}</p>
            </section>
          )}

          <section className="mt-14">
            <SectionLabel
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={filterSubject} onValueChange={setFilterSubject}>
                    <SelectTrigger className="h-8 w-40 text-xs" aria-label={pt ? 'Cadeira' : 'Subject'}>
                      <SelectValue placeholder={pt ? 'Cadeira' : 'Subject'} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{pt ? 'Todas as cadeiras' : 'All subjects'}</SelectItem>
                      {subjects.filter(s => subjectsWithGrades.has(s.id)).map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.abbreviation || s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={sortBy} onValueChange={v => setSortBy(v as 'date' | 'grade')}>
                    <SelectTrigger className="h-8 w-32 text-xs" aria-label={pt ? 'Ordenar' : 'Sort'}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">{pt ? 'Por data' : 'By date'}</SelectItem>
                      <SelectItem value="grade">{pt ? 'Por nota' : 'By grade'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              }
            >
              {filteredGrades.length} {pt ? (filteredGrades.length === 1 ? 'avaliação' : 'avaliações') : (filteredGrades.length === 1 ? 'evaluation' : 'evaluations')}
            </SectionLabel>

            {filteredGrades.length === 0 ? (
              <Quiet title={pt ? 'Sem resultados para este filtro.' : 'No results for this filter.'} />
            ) : (
              <ul key={`${filterSubject}-${sortBy}`} className="page-in">
                {filteredGrades.map((g) => {
                  const norm = normalize(g);
                  const subject = subjects.find(s => s.id === g.subject_id);
                  const meta = [
                    subject ? (subject.abbreviation || subject.name) : null,
                    g.date ? new Date(g.date).toLocaleDateString(pt ? 'pt-PT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
                    g.weight != null ? (pt ? `vale ${g.weight}%` : `worth ${g.weight}%`) : null,
                    gradeLabel(norm, language).toLowerCase(),
                  ].filter(Boolean).join(' · ');
                  return (
                    <li key={g.id} className="group flex items-center gap-4 border-b hair py-4 transition-[padding] duration-300 ease-out hover:pl-3 sm:gap-5">
                      <span aria-hidden className={cn("h-2 w-2 shrink-0 rounded-full", norm >= 10 ? "bg-primary" : "border border-[hsl(var(--ink)/0.5)]")} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[17px] font-medium text-[hsl(var(--ink))]">{g.name}</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{meta}</p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="t-num text-[34px]">{String(g.grade).replace('.', ',')}</span>
                        <span className="ml-1 text-[13px] text-muted-foreground">/ {g.max_grade || 20}</span>
                      </p>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" aria-label={pt ? 'Mais ações' : 'More actions'} className="h-8 w-8 shrink-0 p-0 text-muted-foreground">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(g)}>
                            <Edit className="h-4 w-4 mr-2" /> {pt ? 'Editar' : 'Edit'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(g.id)}>
                            <Trash2 className="h-4 w-4 mr-2" /> {pt ? 'Eliminar' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {confirmDialogJsx}

      <GradeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editingGrade}
        subjects={subjects}
        exams={exams}
        assignments={assignments}
        onCreate={async data => { await createMutation.mutateAsync(data); }}
        onUpdate={async (id, data) => { await updateMutation.mutateAsync({ id, updates: data }); }}
        language={language}
      />
    </DashboardLayout>
  );
}
