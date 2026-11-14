import { useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import { enGB, pt } from 'date-fns/locale';
import { GraduationCap, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { GradeSimulator } from '@/components/subjects/GradeSimulator';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useCreateGrade, useDeleteGrade, useSubjectGrades, useUpdateGrade } from '@/hooks/use-grades';
import { useLanguage } from '@/hooks/useLanguage';
import { PASS_MARK } from '@/lib/grade-simulator';
import { cn } from '@/lib/utils';
import type { Grade } from '@/types/subjects';

interface GradesTabProps {
  subjectId: string;
}

const copy = {
  pt: {
    title: 'Classificações',
    add: 'Nova avaliação',
    emptyTitle: 'Sem avaliações',
    emptyBody: 'Regista testes, trabalhos e exames para veres a média e quanto precisas no que falta.',
    emptyAction: 'Adicionar avaliação',
    average: 'Média da cadeira',
    outOf20: 'em 20',
    passing: 'Acima da linha dos 9,5',
    failing: 'Abaixo da linha dos 9,5',
    count: (n: number) => (n === 1 ? '1 avaliação' : `${n} avaliações`),
    weight: (w: string) => `${w} % da nota`,
    noWeight: 'Sem peso',
    options: (name: string) => `Opções de ${name}`,
    edit: 'Editar',
    remove: 'Eliminar',
    newTitle: 'Nova avaliação',
    editTitle: 'Editar avaliação',
    dialogBody: 'O peso é a percentagem que esta avaliação vale na nota final.',
    name: 'Nome',
    namePlaceholder: 'Ex.: Teste 1',
    grade: 'Nota',
    max: 'Escala',
    weightLabel: 'Peso (%)',
    date: 'Data',
    notes: 'Observações',
    cancel: 'Cancelar',
    save: 'Guardar',
    create: 'Adicionar',
    saving: 'A guardar…',
    nameRequired: 'Escreve o nome da avaliação.',
    gradeInvalid: 'A nota tem de ser um número entre 0 e a escala.',
    maxInvalid: 'A escala tem de ser maior do que 0.',
    weightInvalid: 'O peso tem de estar entre 1 e 100.',
    weightOver: (left: string) => `Os pesos passariam dos 100 %. Sobram ${left} %.`,
    created: 'Avaliação adicionada',
    updated: 'Avaliação atualizada',
    removed: 'Avaliação eliminada',
    saveFailed: 'Não foi possível guardar a avaliação',
    removeFailed: 'Não foi possível eliminar a avaliação',
    confirmTitle: 'Eliminar avaliação',
    confirmBody: (name: string) => `"${name}" deixa de contar para a média. Não dá para desfazer.`,
  },
  en: {
    title: 'Grades',
    add: 'New grade',
    emptyTitle: 'No grades yet',
    emptyBody: 'Record tests, assignments and exams to see your average and what you need on the rest.',
    emptyAction: 'Add grade',
    average: 'Course average',
    outOf20: 'out of 20',
    passing: 'Above the 9.5 pass mark',
    failing: 'Below the 9.5 pass mark',
    count: (n: number) => (n === 1 ? '1 grade' : `${n} grades`),
    weight: (w: string) => `${w}% of the grade`,
    noWeight: 'No weight',
    options: (name: string) => `Options for ${name}`,
    edit: 'Edit',
    remove: 'Delete',
    newTitle: 'New grade',
    editTitle: 'Edit grade',
    dialogBody: 'Weight is the percentage this assessment counts towards the final grade.',
    name: 'Name',
    namePlaceholder: 'E.g. Test 1',
    grade: 'Grade',
    max: 'Scale',
    weightLabel: 'Weight (%)',
    date: 'Date',
    notes: 'Notes',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Add',
    saving: 'Saving…',
    nameRequired: 'Enter a name for the assessment.',
    gradeInvalid: 'The grade must be a number between 0 and the scale.',
    maxInvalid: 'The scale must be greater than 0.',
    weightInvalid: 'Weight must be between 1 and 100.',
    weightOver: (left: string) => `Weights would exceed 100%. ${left}% left.`,
    created: 'Grade added',
    updated: 'Grade updated',
    removed: 'Grade deleted',
    saveFailed: "Couldn't save the grade",
    removeFailed: "Couldn't delete the grade",
    confirmTitle: 'Delete grade',
    confirmBody: (name: string) => `"${name}" will no longer count towards the average. This can't be undone.`,
  },
} as const;

const emptyForm = { name: '', grade: '', max_grade: '20', weight: '', date: '', notes: '' };
type FormErrors = Partial<Record<'name' | 'grade' | 'max_grade' | 'weight', string>>;

const toNumber = (text: string) => Number(text.trim().replace(',', '.'));

export function GradesTab({ subjectId }: GradesTabProps) {
  const { language } = useLanguage();
  const t = copy[language];
  const locale = language === 'pt' ? pt : enGB;
  const { grades, subjectAverage, isLoading } = useSubjectGrades(subjectId);
  const createGrade = useCreateGrade();
  const updateGrade = useUpdateGrade();
  const deleteGrade = useDeleteGrade();
  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const saving = createGrade.isPending || updateGrade.isPending;

  const number = (value: number, digits = 1) =>
    value.toLocaleString(language === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 0, maximumFractionDigits: digits });

  const openNew = () => {
    setEditingGrade(null);
    setForm(emptyForm);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setForm({
      name: grade.name,
      grade: String(grade.grade),
      max_grade: String(grade.max_grade || 20),
      weight: grade.weight != null ? String(grade.weight) : '',
      date: grade.date || '',
      notes: grade.notes || '',
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const value = toNumber(form.grade);
    const max = form.max_grade.trim() === '' ? 20 : toNumber(form.max_grade);
    const weight = form.weight.trim() === '' ? null : toNumber(form.weight);
    const otherWeights = grades.filter((g) => g.id !== editingGrade?.id).reduce((sum, g) => sum + (g.weight ?? 0), 0);

    const next: FormErrors = {};
    if (!form.name.trim()) next.name = t.nameRequired;
    if (!Number.isFinite(max) || max <= 0) next.max_grade = t.maxInvalid;
    if (form.grade.trim() === '' || !Number.isFinite(value) || value < 0 || (!next.max_grade && value > max)) next.grade = t.gradeInvalid;
    if (weight !== null && (!Number.isFinite(weight) || weight <= 0 || weight > 100)) next.weight = t.weightInvalid;
    else if (weight !== null && otherWeights + weight > 100.0001) next.weight = t.weightOver(number(Math.max(100 - otherWeights, 0), 0));
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      subject_id: subjectId || null,
      name: form.name.trim(),
      grade: value,
      max_grade: max,
      weight,
      date: form.date || null,
      notes: form.notes.trim() || null,
    };

    try {
      if (editingGrade) {
        await updateGrade.mutateAsync({ id: editingGrade.id, updates: payload });
        toast.success(t.updated);
      } else {
        await createGrade.mutateAsync(payload);
        toast.success(t.created);
      }
      setDialogOpen(false);
    } catch {
      toast.error(t.saveFailed);
    }
  };

  const handleDelete = async (grade: Grade) => {
    const confirmed = await confirm({
      title: t.confirmTitle,
      description: t.confirmBody(grade.name),
      confirmLabel: t.remove,
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await deleteGrade.mutateAsync(grade.id);
      toast.success(t.removed);
    } catch {
      toast.error(t.removeFailed);
    }
  };

  const field = (key: keyof typeof emptyForm) => ({
    value: form[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [key]: event.target.value })),
  });

  const formatDate = (value: string) => {
    const date = parseISO(value);
    return Number.isNaN(date.getTime()) ? null : format(date, language === 'pt' ? "d 'de' MMM yyyy" : 'd MMM yyyy', { locale });
  };

  return (
    <>
      <div className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1080px] px-4 py-6 md:px-8 md:py-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="font-display text-[26px] font-semibold leading-tight text-foreground">{t.title}</h2>
            {grades.length > 0 && (
              <Button variant="primary" onClick={openNew}>
                <Plus />
                {t.add}
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" aria-busy="true">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          ) : grades.length === 0 ? (
            <div className="rounded-xl border border-dashed border-input">
              <EmptyState icon={GraduationCap} title={t.emptyTitle} description={t.emptyBody} action={{ label: t.emptyAction, onClick: openNew, icon: Plus }} />
            </div>
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <ul className="overflow-hidden rounded-xl border border-border bg-card">
                {grades.map((grade) => {
                  const scale = grade.max_grade || 20;
                  const normalized = (grade.grade / scale) * 20;
                  const date = grade.date ? formatDate(grade.date) : null;
                  return (
                    <li key={grade.id} className="flex items-center gap-4 border-b border-border px-5 py-3.5 last:border-b-0">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-foreground">{grade.name}</p>
                        <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                          {grade.weight ? t.weight(number(grade.weight, 0)) : t.noWeight}
                          {date && <> · {date}</>}
                          {grade.notes && <> · {grade.notes}</>}
                        </p>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary" aria-hidden>
                          <div
                            className={cn('h-full rounded-full', normalized >= PASS_MARK ? 'bg-foreground' : 'bg-destructive')}
                            style={{ width: `${Math.max(0, Math.min(grade.grade / scale, 1)) * 100}%` }}
                          />
                        </div>
                      </div>
                      <p className="tabular shrink-0 text-right">
                        <span className={cn('font-display text-[24px] font-semibold leading-none', normalized >= PASS_MARK ? 'text-foreground' : 'text-destructive')}>
                          {number(grade.grade, 2)}
                        </span>
                        <span className="text-[13px] text-muted-foreground"> / {number(scale, 0)}</span>
                      </p>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground" aria-label={t.options(grade.name)}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => openEdit(grade)}>
                            <Pencil className="mr-2 h-4 w-4" /> {t.edit}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => handleDelete(grade)}>
                            <Trash2 className="mr-2 h-4 w-4" /> {t.remove}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </li>
                  );
                })}
              </ul>

              <div className="min-w-0 space-y-5">
                <section className="rounded-xl border border-border bg-card p-5">
                  <h2 className="section-label font-sans tracking-normal">{t.average}</h2>
                  <p className="mt-3 flex items-baseline gap-2">
                    <span className={cn('font-display tabular text-[48px] font-semibold leading-none', subjectAverage !== null && subjectAverage < PASS_MARK ? 'text-destructive' : 'text-foreground')}>
                      {subjectAverage !== null ? number(subjectAverage) : '—'}
                    </span>
                    <span className="text-sm text-muted-foreground">{t.outOf20}</span>
                  </p>
                  <p className="mt-2 text-[13px] text-muted-foreground">
                    {subjectAverage !== null && <>{subjectAverage >= PASS_MARK ? t.passing : t.failing} · </>}
                    {t.count(grades.length)}
                  </p>
                </section>
                <GradeSimulator grades={grades} language={language} />
              </div>
            </div>
          )}
        </div>
      </div>

      {confirmDialogJsx}

      <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGrade ? t.editTitle : t.newTitle}</DialogTitle>
            <DialogDescription>{t.dialogBody}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="grade-name">{t.name}</Label>
              <Input id="grade-name" autoFocus placeholder={t.namePlaceholder} aria-invalid={!!errors.name} {...field('name')} />
              {errors.name && <p className="text-[13px] text-destructive">{errors.name}</p>}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="grade-value">{t.grade}</Label>
                <Input id="grade-value" inputMode="decimal" placeholder="15,5" aria-invalid={!!errors.grade} {...field('grade')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="grade-max">{t.max}</Label>
                <Input id="grade-max" inputMode="decimal" placeholder="20" aria-invalid={!!errors.max_grade} {...field('max_grade')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="grade-weight">{t.weightLabel}</Label>
                <Input id="grade-weight" inputMode="decimal" placeholder="40" aria-invalid={!!errors.weight} {...field('weight')} />
              </div>
            </div>
            {(errors.grade || errors.max_grade || errors.weight) && (
              <p className="-mt-1 text-[13px] text-destructive">{errors.grade || errors.max_grade || errors.weight}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)]">
              <div className="space-y-1.5">
                <Label htmlFor="grade-date">{t.date}</Label>
                <Input id="grade-date" type="date" {...field('date')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="grade-notes">{t.notes}</Label>
                <Input id="grade-notes" {...field('notes')} />
              </div>
            </div>
            <DialogFooter className="gap-2 pt-2 sm:space-x-0">
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)} disabled={saving}>{t.cancel}</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? t.saving : editingGrade ? t.save : t.create}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
