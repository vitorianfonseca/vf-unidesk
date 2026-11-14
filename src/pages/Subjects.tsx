import { useMemo, useState, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { BookOpen, FileText, GraduationCap, GripVertical, MoreVertical, Pencil, Plus, Search, SearchX, Trash2, User } from 'lucide-react';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SubjectFormDialog, type SubjectFormValues } from '@/components/subjects/SubjectFormDialog';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { LoadError } from '@/components/ui/load-error';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { useSubjectGrades } from '@/hooks/use-grades';
import { useSubjectNotes } from '@/hooks/use-notes';
import { useCreateSubject, useDeleteSubject, useSubjects, useUpdateSubject } from '@/hooks/use-subjects';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { logger } from '@/lib/logger';
import { subjectShortName, subjectTileStyle } from '@/lib/subject-color';
import { cn } from '@/lib/utils';
import type { Subject } from '@/types/subjects';

const copy = {
  pt: {
    title: 'Cadeiras',
    count: (n: number) => (n === 1 ? '1 cadeira neste semestre' : `${n} cadeiras neste semestre`),
    search: 'Procurar cadeira',
    add: 'Nova cadeira',
    notes: (n: number) => (n === 1 ? '1 nota' : `${n} notas`),
    average: 'Média',
    noProfessor: 'Docente por indicar',
    options: (name: string) => `Opções de ${name}`,
    edit: 'Editar',
    remove: 'Eliminar',
    reorder: 'Arrastar para reordenar',
    emptyTitle: 'Ainda não tens cadeiras',
    emptyBody: 'Cria a primeira para começares a guardar notas, exames e presenças.',
    emptyAction: 'Criar cadeira',
    noResultsTitle: 'Nenhuma cadeira com esse nome',
    noResultsBody: 'Confirma como escreveste ou limpa a pesquisa.',
    clearSearch: 'Limpar pesquisa',
    errorTitle: 'Não foi possível carregar as cadeiras',
    errorBody: 'Verifica a ligação à internet e tenta outra vez.',
    retry: 'Tentar outra vez',
    created: 'Cadeira criada',
    updated: 'Alterações guardadas',
    removed: 'Cadeira eliminada',
    createFailed: 'Não foi possível criar a cadeira',
    updateFailed: 'Não foi possível guardar as alterações',
    removeFailed: 'Não foi possível eliminar a cadeira',
    tryAgain: 'Tenta outra vez daqui a pouco.',
    confirmTitle: 'Eliminar cadeira',
    confirmBody: (name: string) => `"${name}" e tudo o que lhe pertence (notas, exames, presenças) vai ser eliminado. Não dá para desfazer.`,
  },
  en: {
    title: 'Courses',
    count: (n: number) => (n === 1 ? '1 course this semester' : `${n} courses this semester`),
    search: 'Find a course',
    add: 'New course',
    notes: (n: number) => (n === 1 ? '1 note' : `${n} notes`),
    average: 'Average',
    noProfessor: 'No lecturer set',
    options: (name: string) => `Options for ${name}`,
    edit: 'Edit',
    remove: 'Delete',
    reorder: 'Drag to reorder',
    emptyTitle: 'No courses yet',
    emptyBody: 'Create your first one to start keeping notes, exams and attendance.',
    emptyAction: 'Create course',
    noResultsTitle: 'No course with that name',
    noResultsBody: 'Check the spelling or clear the search.',
    clearSearch: 'Clear search',
    errorTitle: "Couldn't load your courses",
    errorBody: 'Check your internet connection and try again.',
    retry: 'Try again',
    created: 'Course created',
    updated: 'Changes saved',
    removed: 'Course deleted',
    createFailed: "Couldn't create the course",
    updateFailed: "Couldn't save the changes",
    removeFailed: "Couldn't delete the course",
    tryAgain: 'Try again in a moment.',
    confirmTitle: 'Delete course',
    confirmBody: (name: string) => `"${name}" and everything in it (notes, exams, attendance) will be deleted. This can't be undone.`,
  },
} as const;

type Copy = (typeof copy)['pt' | 'en'];

function SubjectCardStats({ subjectId, t, lang }: { subjectId: string; t: Copy; lang: 'pt' | 'en' }) {
  const { data: notes = [] } = useSubjectNotes(subjectId);
  const { subjectAverage } = useSubjectGrades(subjectId);

  return (
    <dl className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <FileText className="h-3.5 w-3.5" aria-hidden />
        <dd>{t.notes(notes.length)}</dd>
      </div>
      {subjectAverage !== null && (
        <div className="ml-auto flex items-center gap-1.5">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden />
          <dt className="sr-only">{t.average}</dt>
          <dd className={cn('tabular font-semibold', subjectAverage >= 9.5 ? 'text-foreground' : 'text-destructive')}>
            {subjectAverage.toLocaleString(lang === 'pt' ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </dd>
        </div>
      )}
    </dl>
  );
}

export default function Subjects() {
  const { language } = useLanguage();
  const t = copy[language];
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { confirm, confirmDialogJsx } = useConfirmDialog();

  const { subjects, isLoading, error } = useSubjects();
  const createSubject = useCreateSubject();
  const deleteSubject = useDeleteSubject();
  const updateSubject = useUpdateSubject();

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  // Ordem escolhida pelo utilizador, guardada neste dispositivo.
  const [subjectOrder, setSubjectOrder] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('subjectOrder') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  });
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const orderedSubjects = useMemo(() => {
    const all = subjects || [];
    if (subjectOrder.length === 0) return all;
    const index = new Map(subjectOrder.map((id, i) => [id, i]));
    return [...all].sort((a, b) => (index.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (index.get(b.id) ?? Number.MAX_SAFE_INTEGER));
  }, [subjects, subjectOrder]);

  const query = searchQuery.trim().toLowerCase();
  const filteredSubjects = query
    ? orderedSubjects.filter((s) => s.name.toLowerCase().includes(query) || (s.abbreviation || '').toLowerCase().includes(query))
    : orderedSubjects;

  const handleDragOver = (event: DragEvent, overId: string) => {
    event.preventDefault();
    if (!draggedId || draggedId === overId) return;
    const base = orderedSubjects.map((s) => s.id);
    const from = base.indexOf(draggedId);
    const to = base.indexOf(overId);
    if (from === -1 || to === -1) return;
    base.splice(from, 1);
    base.splice(to, 0, draggedId);
    setSubjectOrder(base);
  };

  const handleDragEnd = () => {
    try {
      localStorage.setItem('subjectOrder', JSON.stringify(subjectOrder));
    } catch {
      // Sem localStorage a ordem vale só para esta sessão.
    }
    setDraggedId(null);
  };

  const openCreate = () => {
    setEditingSubject(null);
    setFormOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setFormOpen(true);
  };

  const handleSubmit = async (values: SubjectFormValues) => {
    try {
      if (editingSubject) {
        await updateSubject.mutateAsync({ id: editingSubject.id, updates: values });
        toast({ title: t.updated, description: values.name });
      } else {
        await createSubject.mutateAsync(values);
        toast({ title: t.created, description: values.name });
      }
      setFormOpen(false);
    } catch (err) {
      logger.error('Erro ao guardar cadeira', err);
      toast({ title: editingSubject ? t.updateFailed : t.createFailed, description: t.tryAgain, variant: 'destructive' });
    }
  };

  const handleDelete = async (subject: Subject) => {
    const confirmed = await confirm({
      title: t.confirmTitle,
      description: t.confirmBody(subject.name),
      confirmLabel: t.remove,
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteSubject.mutateAsync(subject.id);
      toast({ title: t.removed, description: subject.name });
    } catch (err) {
      logger.error('Erro ao eliminar cadeira', err);
      toast({ title: t.removeFailed, description: t.tryAgain, variant: 'destructive' });
    }
  };

  const total = subjects?.length ?? 0;

  let content;
  if (isLoading) {
    content = (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[148px] rounded-xl" />
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <LoadError
        title={t.errorTitle}
        description={t.errorBody}
        retryLabel={t.retry}
        onRetry={() => queryClient.invalidateQueries({ queryKey: ['subjects'] })}
      />
    );
  } else if (total === 0) {
    content = (
      <div className="rounded-xl border border-dashed border-input">
        <EmptyState icon={BookOpen} title={t.emptyTitle} description={t.emptyBody} action={{ label: t.emptyAction, onClick: openCreate, icon: Plus }} />
      </div>
    );
  } else if (filteredSubjects.length === 0) {
    content = (
      <div className="rounded-xl border border-dashed border-input">
        <EmptyState icon={SearchX} title={t.noResultsTitle} description={t.noResultsBody}>
          <Button onClick={() => setSearchQuery('')}>{t.clearSearch}</Button>
        </EmptyState>
      </div>
    );
  } else {
    content = (
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredSubjects.map((subject) => (
          <li
            key={subject.id}
            draggable={!query}
            onDragStart={(event) => {
              setDraggedId(subject.id);
              event.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(event) => handleDragOver(event, subject.id)}
            onDragEnd={handleDragEnd}
            className={cn(
              'group relative rounded-xl border border-border bg-card p-4 transition-[border-color,box-shadow,opacity] duration-150 hover:border-foreground/25 hover:shadow-soft focus-within:border-foreground/40',
              draggedId === subject.id && 'opacity-40',
            )}
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] font-bold tracking-tight"
                style={subjectTileStyle(subject)}
              >
                {subjectShortName(subject)}
              </span>
              <div className="min-w-0 flex-1 pr-8">
                <h2 className="font-sans text-[15px] font-semibold leading-snug tracking-normal text-foreground">
                  {/* A ligação cobre o cartão inteiro; o menu fica por cima. */}
                  <Link to={`/cadeiras/${subject.slug}`} className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-xl">
                    {subject.name}
                  </Link>
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted-foreground">
                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{subject.professor || t.noProfessor}</span>
                </p>
              </div>
            </div>

            <SubjectCardStats subjectId={subject.id} t={t} lang={language} />

            <div className="absolute right-2 top-2 z-10 flex items-center">
              {!query && (
                <GripVertical
                  aria-label={t.reorder}
                  className="hidden h-4 w-4 cursor-grab text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 md:block"
                />
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t.options(subject.name)}
                    className="h-8 w-8 text-muted-foreground md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100 md:data-[state=open]:opacity-100"
                  >
                    <MoreVertical />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => openEdit(subject)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    {t.edit}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => handleDelete(subject)} className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    {t.remove}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title={t.title}
        description={!isLoading && !error && total > 0 ? t.count(total) : undefined}
        actions={
          <>
            {total > 0 && (
              <div className="relative min-w-0 flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                  type="search"
                  aria-label={t.search}
                  placeholder={t.search}
                  className="h-9 w-full pl-9 sm:w-56"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
            )}
            <Button variant="primary" onClick={openCreate} className="shrink-0">
              <Plus />
              {t.add}
            </Button>
          </>
        }
      />

      {content}

      <SubjectFormDialog open={formOpen} onOpenChange={setFormOpen} subject={editingSubject} onSubmit={handleSubmit} language={language} />
      {confirmDialogJsx}
    </DashboardLayout>
  );
}
