import { useState, useMemo, useEffect } from 'react';
import { PageTitle } from '@/components/editorial/PageTitle';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useGrades, useCreateGrade, useUpdateGrade, useDeleteGrade } from '@/hooks/use-grades';
import { useSubjects } from '@/hooks/use-subjects';
import { useExams } from '@/hooks/use-exams';
import { useAssignments } from '@/hooks/use-assignments';
import { gradesService } from '@/services/grades.service';
import type { Grade } from '@/types/subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import {
  Plus, GraduationCap, MoreHorizontal, Edit, Trash2,
  TrendingUp, BookOpen, Hash, Layers, Loader2, Link2,
} from 'lucide-react';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const normalize = (g: Grade) => (g.grade / (g.max_grade || 20)) * 20;

const gradeColor = (n: number) =>
  n >= 14 ? 'hsl(var(--primary))' :
  n >= 10 ? 'hsl(var(--warning))' :
  'hsl(var(--destructive))';

const gradeLabel = (n: number, lang: string) => {
  if (n >= 16) return lang === 'pt' ? 'Excelente' : 'Excellent';
  if (n >= 14) return lang === 'pt' ? 'Bom' : 'Good';
  if (n >= 10) return lang === 'pt' ? 'Suficiente' : 'Pass';
  return lang === 'pt' ? 'Reprovado' : 'Fail';
};

const TOTAL_ECTS = 180;

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const avg: number = payload[0].value;
  return (
    <div className="bg-card border border-border/50 shadow-md rounded-lg px-3 py-2 text-sm">
      <p className="font-semibold text-foreground">{payload[0].payload.name}</p>
      <p className="text-muted-foreground">{avg.toFixed(1)} <span className="text-xs">/ 20</span></p>
    </div>
  );
}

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
  const approved  = grades.filter(g => { const n = normalize(g); return n >= 10 && n < 16; }).length;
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

  const chartHeight = Math.max(160, subjectAvgs.length * 52);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <PageTitle size="md" heavy={pt ? 'As tuas' : 'Your'} thin={pt ? 'Notas' : 'Grades'} script={pt ? 'média' : 'average'} className="mb-3" />
            <p className="text-sm text-muted-foreground mt-0.5">
              {pt ? 'Acompanha o teu desempenho académico' : 'Track your academic performance'}
            </p>
          </div>
          <Button onClick={openAdd} size="sm" className="gap-2 self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            {pt ? 'Adicionar avaliação' : 'Add evaluation'}
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: TrendingUp, label: pt ? 'Média Geral' : 'Overall Avg', value: overallAverage != null ? overallAverage.toFixed(1) : '—', color: overallAverage != null ? gradeColor(overallAverage) : undefined },
            { icon: Hash, label: pt ? 'Avaliações' : 'Evaluations', value: String(grades.length) },
            { icon: BookOpen, label: pt ? 'Cadeiras' : 'Subjects', value: String(subjectsWithGrades.size) },
            { icon: Layers, label: 'ECTS', value: String(totalEcts) },
          ].map(({ icon: Icon, label, value, color }) => (
            <Card key={label} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-secondary shrink-0">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground truncate">{label}</p>
                  <p className="text-xl font-bold leading-tight" style={{ color: color ?? 'hsl(var(--foreground))' }}>
                    {value}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {grades.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary/60 flex items-center justify-center mb-4">
              <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <h3 className="font-semibold text-foreground/80 mb-1">{pt ? 'Sem avaliações' : 'No evaluations'}</h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-xs">
              {pt ? 'Regista as tuas notas para acompanhar o desempenho.' : 'Record your grades to track performance.'}
            </p>
            <Button onClick={openAdd} variant="outline" size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              {pt ? 'Adicionar primeira avaliação' : 'Add first evaluation'}
            </Button>
          </Card>
        ) : (
          <>
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {subjectAvgs.length > 0 && (
                <Card className="p-5 lg:col-span-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-4">
                    {pt ? 'Média por cadeira' : 'Average per subject'}
                  </p>
                  <ResponsiveContainer width="100%" height={chartHeight}>
                    <BarChart data={subjectAvgs} layout="vertical"
                      margin={{ left: 0, right: 28, top: 0, bottom: 0 }} barCategoryGap="28%">
                      <CartesianGrid horizontal={false} stroke="hsl(var(--border))" strokeOpacity={0.4} />
                      <XAxis type="number" domain={[0, 20]} ticks={[0, 5, 10, 15, 20]}
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={44}
                        tick={{ fontSize: 12, fill: 'hsl(var(--foreground))', fontWeight: 500 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.5 }} />
                      <ReferenceLine x={10} stroke="hsl(var(--border))" strokeDasharray="4 3" strokeWidth={1.5}
                        label={{ value: '10', position: 'insideTopLeft', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                      <Bar dataKey="avg" radius={[0, 4, 4, 0]} maxBarSize={22}>
                        {subjectAvgs.map(entry => (
                          <Cell key={entry.id}
                            fill={gradeColor(entry.avg)} fillOpacity={0.18 + (entry.avg / 20) * 0.62}
                            stroke={gradeColor(entry.avg)} strokeWidth={1.5} strokeOpacity={0.7} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              )}

              <div className={cn("flex flex-col gap-4", subjectAvgs.length === 0 && "lg:col-span-3")}>
                <Card className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      {pt ? 'Progresso ECTS' : 'ECTS Progress'}
                    </p>
                    <span className="text-sm tabular-nums text-muted-foreground">{totalEcts} / {TOTAL_ECTS}</span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min((totalEcts / TOTAL_ECTS) * 100, 100)}%`, backgroundColor: 'hsl(var(--primary))' }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {Math.round((totalEcts / TOTAL_ECTS) * 100)}% {pt ? 'concluído' : 'completed'}
                  </p>
                </Card>

                <Card className="p-5 flex-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-4">
                    {pt ? 'Distribuição' : 'Distribution'}
                  </p>
                  <div className="flex gap-2 h-16">
                    {[
                      { label: pt ? 'Excelente' : 'Excellent', count: excellent, color: 'hsl(var(--primary))' },
                      { label: pt ? 'Aprovado' : 'Pass', count: approved, color: 'hsl(var(--warning))' },
                      { label: pt ? 'Reprovado' : 'Fail', count: failed, color: 'hsl(var(--destructive))' },
                    ].filter(d => d.count > 0).map(d => (
                      <div key={d.label} className="flex-1 flex flex-col items-center justify-center rounded-xl bg-secondary/40 gap-0.5">
                        <span className="text-xl font-bold leading-none" style={{ color: d.color }}>{d.count}</span>
                        <span className="text-[11px] text-muted-foreground">{d.label}</span>
                      </div>
                    ))}
                    {excellent + approved + failed === 0 && (
                      <p className="text-sm text-muted-foreground self-center mx-auto">—</p>
                    )}
                  </div>
                </Card>
              </div>
            </div>

            {/* Grades list */}
            <div>
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {pt ? 'Avaliações' : 'Evaluations'}
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <Select value={filterSubject} onValueChange={setFilterSubject}>
                    <SelectTrigger className="h-8 text-xs w-40">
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
                    <SelectTrigger className="h-8 text-xs w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">{pt ? 'Por data' : 'By date'}</SelectItem>
                      <SelectItem value="grade">{pt ? 'Por nota' : 'By grade'}</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {filteredGrades.length} {pt ? (filteredGrades.length === 1 ? 'avaliação' : 'avaliações') : 'evaluations'}
                  </span>
                </div>
              </div>

              {filteredGrades.length === 0 ? (
                <Card className="flex items-center justify-center py-10">
                  <p className="text-sm text-muted-foreground">{pt ? 'Sem resultados para este filtro.' : 'No results for this filter.'}</p>
                </Card>
              ) : (
                <div className="space-y-1.5">
                  {filteredGrades.map((g, index) => {
                    const norm = normalize(g);
                    const color = gradeColor(norm);
                    const subject = subjects.find(s => s.id === g.subject_id);
                    const percentage = (g.grade / (g.max_grade || 20)) * 100;
                    return (
                      <div
                        key={g.id}
                        className="group flex items-center gap-3 px-4 py-3 rounded-xl border border-border/50 bg-card hover:bg-primary/[0.03] hover:border-border transition-all duration-150"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <div className="w-0.5 h-8 rounded-full shrink-0" style={{ backgroundColor: color }} />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm text-foreground truncate">{g.name}</span>
                            {subject && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                                {subject.abbreviation || subject.name}
                              </Badge>
                            )}
                            {g.weight != null && (
                              <span className="text-[10px] text-muted-foreground shrink-0">{g.weight}%</span>
                            )}
                          </div>
                          {g.date && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(g.date).toLocaleDateString(pt ? 'pt-PT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>

                        <div className="hidden sm:flex items-center gap-2 w-24 shrink-0">
                          <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(percentage, 100)}%`, backgroundColor: color, opacity: 0.65 }}
                            />
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-lg font-bold tabular-nums text-foreground">{g.grade}</span>
                          <span className="text-xs text-muted-foreground">/{g.max_grade || 20}</span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="hidden sm:inline text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary" style={{ color }}>
                            {gradeLabel(norm, language)}
                          </span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEdit(g)}>
                                <Edit className="h-4 w-4 mr-2" /> {pt ? 'Editar' : 'Edit'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleDelete(g.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" /> {pt ? 'Eliminar' : 'Delete'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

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
