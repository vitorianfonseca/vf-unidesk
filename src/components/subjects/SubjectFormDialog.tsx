import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCssColorAsHex } from '@/lib/utils';
import type { Subject } from '@/types/subjects';

export interface SubjectFormValues {
  name: string;
  abbreviation: string;
  professor: string | null;
  room: string | null;
  color: string | null;
  min_attendance_pct: number;
}

interface SubjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Cadeira a editar. Sem ela, o diálogo cria uma nova. */
  subject?: Subject | null;
  onSubmit: (values: SubjectFormValues) => Promise<void>;
  language: 'pt' | 'en';
}

const copy = {
  pt: {
    createTitle: 'Nova cadeira',
    createDescription: 'O nome e a abreviatura são obrigatórios. O resto podes preencher depois.',
    editTitle: 'Editar cadeira',
    editDescription: 'Altera os dados desta cadeira.',
    name: 'Nome',
    namePlaceholder: 'Ex.: Análise Matemática I',
    nameRequired: 'Escreve o nome da cadeira.',
    abbreviation: 'Abreviatura',
    abbreviationPlaceholder: 'Ex.: AM1',
    abbreviationRequired: 'Escreve uma abreviatura, até 6 caracteres.',
    professor: 'Docente',
    professorPlaceholder: 'Ex.: João Silva',
    room: 'Sala',
    roomPlaceholder: 'Ex.: A2.01',
    minAttendance: 'Presenças mínimas (%)',
    minAttendanceHelp: 'Usa 0 se a cadeira não exige presenças.',
    minAttendanceInvalid: 'Tem de ser um número inteiro entre 0 e 100.',
    color: 'Cor',
    colorTheme: 'A usar a cor do tema.',
    colorCustom: 'Cor própria desta cadeira.',
    useTheme: 'Usar a cor do tema',
    cancel: 'Cancelar',
    create: 'Criar cadeira',
    save: 'Guardar alterações',
    saving: 'A guardar…',
  },
  en: {
    createTitle: 'New course',
    createDescription: 'Name and abbreviation are required. You can fill in the rest later.',
    editTitle: 'Edit course',
    editDescription: 'Change the details of this course.',
    name: 'Name',
    namePlaceholder: 'E.g. Calculus I',
    nameRequired: 'Enter the course name.',
    abbreviation: 'Abbreviation',
    abbreviationPlaceholder: 'E.g. CAL1',
    abbreviationRequired: 'Enter an abbreviation, up to 6 characters.',
    professor: 'Lecturer',
    professorPlaceholder: 'E.g. John Smith',
    room: 'Room',
    roomPlaceholder: 'E.g. A2.01',
    minAttendance: 'Minimum attendance (%)',
    minAttendanceHelp: 'Use 0 if the course has no attendance requirement.',
    minAttendanceInvalid: 'Must be a whole number between 0 and 100.',
    color: 'Colour',
    colorTheme: 'Using the theme colour.',
    colorCustom: 'This course has its own colour.',
    useTheme: 'Use the theme colour',
    cancel: 'Cancel',
    create: 'Create course',
    save: 'Save changes',
    saving: 'Saving…',
  },
} as const;

/** Lê o campo de presenças mínimas: inteiro de 0 a 100, ou null se for inválido. */
export function parseMinAttendancePct(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return null;
  if (parsed < 0 || parsed > 100) return null;
  return parsed;
}

const emptyForm = { name: '', abbreviation: '', professor: '', room: '', color: null as string | null, minAttendancePct: '75' };

/** Um só formulário para criar e editar cadeiras. */
export function SubjectFormDialog({ open, onOpenChange, subject, onSubmit, language }: SubjectFormDialogProps) {
  const t = copy[language];
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<{ name?: string; abbreviation?: string; minAttendancePct?: string }>({});
  const [saving, setSaving] = useState(false);

  // Repõe o formulário sempre que o diálogo abre, para não mostrar restos da última vez.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      subject
        ? {
            name: subject.name,
            abbreviation: subject.abbreviation || '',
            professor: subject.professor || '',
            room: subject.room || '',
            color: subject.color || null,
            minAttendancePct: String(subject.min_attendance_pct ?? 75),
          }
        : emptyForm,
    );
  }, [open, subject]);

  const themeColor = open ? getCssColorAsHex('--primary', '#D7EB3C') : '#D7EB3C';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const minAttendancePct = parseMinAttendancePct(form.minAttendancePct);
    const abbreviation = form.abbreviation.trim();
    const nextErrors = {
      name: form.name.trim() ? undefined : t.nameRequired,
      abbreviation: abbreviation && abbreviation.length <= 6 ? undefined : t.abbreviationRequired,
      minAttendancePct: minAttendancePct === null ? t.minAttendanceInvalid : undefined,
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.abbreviation || minAttendancePct === null) return;

    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        abbreviation,
        professor: form.professor.trim() || null,
        room: form.room.trim() || null,
        color: form.color,
        min_attendance_pct: minAttendancePct,
      });
    } finally {
      setSaving(false);
    }
  };

  const field = (key: keyof typeof emptyForm) => ({
    value: (form[key] ?? '') as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{subject ? t.editTitle : t.createTitle}</DialogTitle>
          <DialogDescription>{subject ? t.editDescription : t.createDescription}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]">
            <div className="space-y-1.5">
              <Label htmlFor="subject-name">{t.name}</Label>
              <Input id="subject-name" autoFocus placeholder={t.namePlaceholder} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'subject-name-error' : undefined} {...field('name')} />
              {errors.name && <p id="subject-name-error" className="text-[13px] text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject-abbr">{t.abbreviation}</Label>
              <Input id="subject-abbr" maxLength={6} placeholder={t.abbreviationPlaceholder} aria-invalid={!!errors.abbreviation} aria-describedby={errors.abbreviation ? 'subject-abbr-error' : undefined} {...field('abbreviation')} />
            </div>
          </div>
          {errors.abbreviation && <p id="subject-abbr-error" className="-mt-2 text-[13px] text-destructive">{errors.abbreviation}</p>}

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]">
            <div className="space-y-1.5">
              <Label htmlFor="subject-professor">{t.professor}</Label>
              <Input id="subject-professor" placeholder={t.professorPlaceholder} {...field('professor')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject-room">{t.room}</Label>
              <Input id="subject-room" placeholder={t.roomPlaceholder} {...field('room')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="subject-min-attendance">{t.minAttendance}</Label>
            <Input
              id="subject-min-attendance"
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              max="100"
              className="sm:w-32"
              aria-invalid={!!errors.minAttendancePct}
              aria-describedby="subject-min-attendance-help"
              {...field('minAttendancePct')}
            />
            <p id="subject-min-attendance-help" className={errors.minAttendancePct ? 'text-[13px] text-destructive' : 'text-[13px] text-muted-foreground'}>
              {errors.minAttendancePct ?? t.minAttendanceHelp}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label>{t.color}</Label>
              {form.color && (
                <Button type="button" variant="link" size="sm" className="h-auto text-[13px]" onClick={() => setForm((prev) => ({ ...prev, color: null }))}>
                  {t.useTheme}
                </Button>
              )}
            </div>
            <p className="text-[13px] text-muted-foreground">{form.color ? t.colorCustom : t.colorTheme}</p>
            <ColorPicker value={form.color || themeColor} onChange={(color) => setForm((prev) => ({ ...prev, color }))} />
          </div>

          <DialogFooter className="gap-2 pt-2 sm:space-x-0">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
              {t.cancel}
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? t.saving : subject ? t.save : t.create}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
