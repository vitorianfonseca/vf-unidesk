import { formatDistanceToNow, parseISO } from 'date-fns';
import { enGB, pt } from 'date-fns/locale';
import { FileText, MapPin, Plus, Upload, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useSubjectAttendance } from '@/hooks/use-attendance';
import { useSubjectExams } from '@/hooks/use-exams';
import { useSubjectGrades } from '@/hooks/use-grades';
import { useLanguage } from '@/hooks/useLanguage';
import { PASS_MARK } from '@/lib/grade-simulator';
import { subjectShortName, subjectTileStyle } from '@/lib/subject-color';
import { nextExam } from '@/lib/today';
import { cn } from '@/lib/utils';

type Section = 'classificacoes' | 'exames' | 'presencas';

interface SubjectLandingProps {
  subject: {
    id: string;
    name: string;
    abbreviation?: string | null;
    code?: string | null;
    color?: string | null;
    professor?: string | null;
    room?: string | null;
    min_attendance_pct?: number | null;
  };
  notes: { id: string; title: string; updated_at: string }[];
  onOpenNote: (id: string) => void;
  onCreateNote: () => void;
  onUpload?: () => void;
  onOpenSection: (section: Section) => void;
  isReadMode?: boolean;
}

const copy = {
  pt: {
    average: 'Média',
    attendance: 'Presenças',
    nextExam: 'Próximo exame',
    none: '—',
    noGrades: 'Sem notas',
    noAttendance: 'Sem registos',
    noExam: 'Nenhum marcado',
    minimum: (pct: number) => `mínimo ${pct} %`,
    inDays: (n: number) => (n === 0 ? 'É hoje' : n === 1 ? 'Amanhã' : `Daqui a ${n} dias`),
    recent: 'Notas recentes',
    newNote: 'Nova nota',
    upload: 'Carregar ficheiro',
    emptyTitle: 'Ainda sem notas nesta cadeira',
    emptyBody: 'Escreve a primeira ou carrega os slides e PDFs das aulas.',
    untitled: 'Sem título',
    edited: (when: string) => `Editada ${when}`,
  },
  en: {
    average: 'Average',
    attendance: 'Attendance',
    nextExam: 'Next exam',
    none: '—',
    noGrades: 'No grades',
    noAttendance: 'No records',
    noExam: 'None scheduled',
    minimum: (pct: number) => `minimum ${pct}%`,
    inDays: (n: number) => (n === 0 ? "It's today" : n === 1 ? 'Tomorrow' : `In ${n} days`),
    recent: 'Recent notes',
    newNote: 'New note',
    upload: 'Upload file',
    emptyTitle: 'No notes in this course yet',
    emptyBody: 'Write the first one or upload slides and PDFs from class.',
    untitled: 'Untitled',
    edited: (when: string) => `Edited ${when}`,
  },
} as const;

/** O que se vê ao abrir uma cadeira sem nenhuma nota selecionada: o estado da cadeira e as notas recentes. */
export function SubjectLanding({ subject, notes, onOpenNote, onCreateNote, onUpload, onOpenSection, isReadMode }: SubjectLandingProps) {
  const { language } = useLanguage();
  const t = copy[language];
  const locale = language === 'pt' ? pt : enGB;

  const { subjectAverage } = useSubjectGrades(subject.id);
  const { records, stats } = useSubjectAttendance(subject.id);
  const { data: exams = [] } = useSubjectExams(subject.id);
  const exam = nextExam(exams, new Date());
  const minimum = subject.min_attendance_pct ?? 0;

  const number = (value: number) =>
    value.toLocaleString(language === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const recent = [...notes]
    .sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))
    .slice(0, 6);

  const facts: { key: Section; label: string; value: string; detail: string; bad?: boolean }[] = [
    {
      key: 'classificacoes',
      label: t.average,
      value: subjectAverage !== null ? number(subjectAverage) : t.none,
      detail: subjectAverage !== null ? '' : t.noGrades,
      bad: subjectAverage !== null && subjectAverage < PASS_MARK,
    },
    {
      key: 'presencas',
      label: t.attendance,
      value: records.length > 0 ? `${stats.attendanceRate} %` : t.none,
      detail: records.length > 0 ? (minimum > 0 ? t.minimum(minimum) : '') : t.noAttendance,
      bad: records.length > 0 && minimum > 0 && stats.attendanceRate < minimum,
    },
    {
      key: 'exames',
      label: t.nextExam,
      value: exam ? t.inDays(exam.days) : t.none,
      detail: exam ? exam.item.title : t.noExam,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[880px] px-4 py-6 md:px-8 md:py-10">
        <header className="flex items-start gap-4">
          <span aria-hidden className="flex h-14 min-w-14 items-center justify-center rounded-xl px-2 text-base font-bold" style={subjectTileStyle(subject)}>
            {subjectShortName(subject)}
          </span>
          <div className="min-w-0">
            <h1 className="text-[28px] font-semibold leading-[1.1] sm:text-[34px]">{subject.name}</h1>
            {(subject.professor || subject.room) && (
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {subject.professor && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" aria-hidden />
                    {subject.professor}
                  </span>
                )}
                {subject.room && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {subject.room}
                  </span>
                )}
              </p>
            )}
          </div>
        </header>

        <ul className="mt-8 grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-3">
          {facts.map((fact) => (
            <li key={fact.key} className="border-b border-border last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
              <button
                type="button"
                onClick={() => onOpenSection(fact.key)}
                className="flex w-full flex-col items-start px-5 py-4 text-left transition-colors duration-150 hover:bg-secondary/60"
              >
                <span className="section-label">{fact.label}</span>
                <span className={cn('font-display tabular mt-1 text-[26px] font-semibold leading-tight', fact.bad ? 'text-destructive' : 'text-foreground')}>
                  {fact.value}
                </span>
                <span className="mt-0.5 min-h-[18px] max-w-full truncate text-[13px] text-muted-foreground">{fact.detail}</span>
              </button>
            </li>
          ))}
        </ul>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="section-label">{t.recent}</h2>
            {!isReadMode && notes.length > 0 && (
              <div className="flex items-center gap-2">
                {onUpload && (
                  <Button size="sm" onClick={onUpload}>
                    <Upload />
                    {t.upload}
                  </Button>
                )}
                <Button size="sm" variant="primary" onClick={onCreateNote}>
                  <Plus />
                  {t.newNote}
                </Button>
              </div>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-input">
              <EmptyState icon={FileText} title={t.emptyTitle} description={t.emptyBody}>
                {!isReadMode && (
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="primary" onClick={onCreateNote}>
                      <Plus />
                      {t.newNote}
                    </Button>
                    {onUpload && (
                      <Button onClick={onUpload}>
                        <Upload />
                        {t.upload}
                      </Button>
                    )}
                  </div>
                )}
              </EmptyState>
            </div>
          ) : (
            <ul className="overflow-hidden rounded-xl border border-border bg-card">
              {recent.map((note) => {
                const updated = note.updated_at ? parseISO(note.updated_at) : null;
                const when = updated && !Number.isNaN(updated.getTime()) && updated.getTime() <= Date.now() ? formatDistanceToNow(updated, { addSuffix: true, locale }) : null;
                return (
                  <li key={note.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onOpenNote(note.id)}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-secondary/60"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-foreground">{note.title || t.untitled}</span>
                      {when && <span className="shrink-0 text-[13px] text-muted-foreground">{t.edited(when)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
