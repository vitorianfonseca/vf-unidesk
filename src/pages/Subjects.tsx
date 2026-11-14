import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageHero } from '@/components/editorial/PageHero';
import { SubjectFace } from '@/components/editorial/SubjectFace';
import { Deck3D } from '@/components/motion/Deck3D';
import { subjectShortName } from '@/lib/subject-color';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, ChevronRight, Trash2, Edit } from 'lucide-react';
import { useSubjects, useCreateSubject, useDeleteSubject, useUpdateSubject } from '@/hooks/use-subjects';
import { useSubjectNotes } from '@/hooks/use-notes';
import { useSubjectGrades } from '@/hooks/use-grades';
import { useToast } from '@/hooks/use-toast';
import { cn, getCssColorAsHex } from '@/lib/utils';
import type { Subject } from '@/types/subjects';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { ColorPicker } from '@/components/ui/color-picker';
import { logger } from '@/lib/logger';
import { useTheme } from '@/hooks/useTheme';
import { useColorTheme } from '@/hooks/useColorTheme';
import { useMemo } from 'react';


// Parses and validates the "minimum attendance %" form field (0-100 integer).
// Returns null when the value is missing or out of range.
function parseMinAttendancePct(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  const rounded = Math.round(parsed);
  if (rounded < 0 || rounded > 100) return null;
  return rounded;
}

function SubjectDeckFace({ subject, index }: { subject: Subject; index: number }) {
  const { data: notes = [] } = useSubjectNotes(subject.id);
  const { subjectAverage } = useSubjectGrades(subject.id);
  const stats = [
    ...(subjectAverage !== null ? [{ label: 'Média', value: subjectAverage.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }] : []),
    { label: notes.length === 1 ? 'nota' : 'notas', value: String(notes.length) },
  ];
  return <SubjectFace index={index} short={subjectShortName(subject)} name={subject.name} professor={subject.professor} stats={stats} />;
}

export default function Subjects() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { confirm, confirmDialogJsx } = useConfirmDialog();
  const { resolvedTheme } = useTheme();
  const { colorTheme, customColor } = useColorTheme();

  const searchQuery = '';
  const [isCreatingSubject, setIsCreatingSubject] = useState(false);

  // Recalculate theme color when light/dark mode or color theme changes.
  // For custom color, use state directly to avoid CSS timing issues.
  const themeColor = useMemo(() => {
    if (colorTheme === 'custom') return customColor;
    return getCssColorAsHex('--primary');
  }, [resolvedTheme, colorTheme, customColor]);

  const [newSubjectData, setNewSubjectData] = useState({
    name: '',
    abbreviation: '',
    professor: '',
    color: null as string | null,
    minAttendancePct: '75',
  });

  // Edit subject state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectData, setEditSubjectData] = useState({
    name: '',
    abbreviation: '',
    professor: '',
    room: '',
    color: null as string | null,
    minAttendancePct: '75',
  });

  // Use real data from Supabase
  const { subjects, isLoading, error } = useSubjects();
  const createSubject = useCreateSubject();
  const deleteSubject = useDeleteSubject();
  const updateSubject = useUpdateSubject();

  // Drag-to-reorder
  const [subjectOrder, setSubjectOrder] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('subjectOrder') || '[]'); } catch { return []; }
  });
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const orderedSubjects = useMemo(() => {
    const all = subjects || [];
    if (subjectOrder.length === 0) return all;
    const idx = new Map(subjectOrder.map((id, i) => [id, i]));
    return [...all].sort((a, b) => (idx.get(a.id) ?? 999) - (idx.get(b.id) ?? 999));
  }, [subjects, subjectOrder]);

  const filteredSubjects = orderedSubjects.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.abbreviation || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const safeIndex = Math.min(activeIndex ?? Math.floor((filteredSubjects.length - 1) / 2), Math.max(filteredSubjects.length - 1, 0));
  const current = filteredSubjects[safeIndex];

  const handleSubjectDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSubjectDragOver = (e: React.DragEvent, overId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === overId) return;
    const all = subjects || [];
    const base = subjectOrder.length > 0 ? subjectOrder : all.map(s => s.id);
    const from = base.indexOf(draggedId);
    const to = base.indexOf(overId);
    if (from === -1 || to === -1) return;
    const next = [...base];
    next.splice(from, 1);
    next.splice(to, 0, draggedId);
    setSubjectOrder(next);
  };

  const handleSubjectDragEnd = () => {
    localStorage.setItem('subjectOrder', JSON.stringify(subjectOrder));
    setDraggedId(null);
  };

  // Show error if database tables don't exist
  // Exibir erro real do Supabase, mas permitir criar cadeira se for só "tabela vazia"
  if (error) {
    logger.error('Erro ao buscar cadeiras', error);
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-destructive mb-2">Erro ao carregar cadeiras</h2>
            <p className="text-muted-foreground mb-4">
              Ocorreu um erro ao tentar buscar as cadeiras.<br />
              <span className="text-destructive">{error.message}</span>
            </p>
            {/* Este ramo não desenha o diálogo de criação: o botão antigo não abria nada. */}
            <Button onClick={() => window.location.reload()}>
              Tentar novamente
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleCreateSubject = async () => {
    if (!newSubjectData.name.trim() || !newSubjectData.abbreviation.trim()) {
      toast({
        title: 'Erro',
        description: 'Nome e abreviatura são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const minAttendancePct = parseMinAttendancePct(newSubjectData.minAttendancePct);
    if (minAttendancePct === null) {
      toast({
        title: 'Erro',
        description: 'A percentagem mínima de presenças deve ser um número entre 0 e 100.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await createSubject.mutateAsync({
        name: newSubjectData.name,
        abbreviation: newSubjectData.abbreviation,
        professor: newSubjectData.professor || null,
        color: newSubjectData.color,
        min_attendance_pct: minAttendancePct,
      });

      toast({
        title: 'Cadeira criada',
        description: `A cadeira "${newSubjectData.name}" foi criada com sucesso.`,
      });

      setNewSubjectData({
        name: '',
        abbreviation: '',
        professor: '',
        color: null,
        minAttendancePct: '75',
      });
      setIsCreatingSubject(false);
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível criar a cadeira.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteSubject = async (subjectId: string, subjectName: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const confirmed = await confirm({
      title: 'Eliminar cadeira',
      description: `Tens a certeza que queres eliminar a cadeira "${subjectName}"? Esta ação não pode ser revertida.`,
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteSubject.mutateAsync(subjectId);
      toast({
        title: 'Cadeira eliminada',
        description: `A cadeira "${subjectName}" foi eliminada com sucesso.`,
      });
    } catch {
      toast({
        title: 'Erro',
        description: 'Não foi possível eliminar a cadeira.',
        variant: 'destructive',
      });
    }
  };

  const handleEditSubject = (subject: Subject, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSubject(subject);
    setEditSubjectData({
      name: subject.name,
      abbreviation: subject.abbreviation || '',
      professor: subject.professor || '',
      room: subject.room || '',
      color: subject.color || null,
      minAttendancePct: String(subject.min_attendance_pct ?? 75),
    });
  };

  const handleSaveSubject = async () => {
    if (!editingSubject) return;

    // A criação já exigia isto; a edição deixava gravar uma cadeira sem nome.
    if (!editSubjectData.name.trim() || !editSubjectData.abbreviation.trim()) {
      toast({
        title: 'Erro',
        description: 'Nome e abreviatura são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    const minAttendancePct = parseMinAttendancePct(editSubjectData.minAttendancePct);
    if (minAttendancePct === null) {
      toast({
        title: 'Erro',
        description: 'A percentagem mínima de presenças deve ser um número entre 0 e 100.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await updateSubject.mutateAsync({
        id: editingSubject.id,
        updates: {
          name: editSubjectData.name,
          abbreviation: editSubjectData.abbreviation,
          professor: editSubjectData.professor || null,
          room: editSubjectData.room || null,
          color: editSubjectData.color || null,
          min_attendance_pct: minAttendancePct,
        },
      });
      toast({
        title: 'Cadeira atualizada',
        description: 'As informações foram guardadas com sucesso.',
      });
      setEditingSubject(null);
    } catch {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar a cadeira.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">A carregar...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHero
        heavy={language === 'pt' ? 'As tuas' : 'Your'}
        thin={language === 'pt' ? 'Cadeiras' : 'Courses'}
        script={current ? (current.abbreviation || current.name).slice(0, 14) : undefined}
        meta={language === 'pt'
          ? `${subjects?.length || 0} ${subjects?.length === 1 ? 'cadeira' : 'cadeiras'} neste semestre. Usa as setas ou clica num cartão.`
          : `${subjects?.length || 0} ${subjects?.length === 1 ? 'course' : 'courses'} this semester. Use the arrow keys or click a card.`}
        actions={
          <button type="button" className="link-line text-[15px]" onClick={() => setIsCreatingSubject(true)}>
            <Plus className="h-4 w-4" />
            {language === 'pt' ? 'Nova cadeira' : 'New subject'}
          </button>
        }
      />
      <div>
        {filteredSubjects.length > 0 && current ? (
          <div className="grid items-center gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
            {/* Índice numerado; arrasta para reordenar */}
            <ol className="order-2 lg:order-1">
              {filteredSubjects.map((subject, index) => (
                <li
                  key={subject.id}
                  draggable
                  onDragStart={(e) => handleSubjectDragStart(e, subject.id)}
                  onDragOver={(e) => handleSubjectDragOver(e, subject.id)}
                  onDragEnd={handleSubjectDragEnd}
                  style={{ opacity: draggedId === subject.id ? 0.4 : 1 }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    onDoubleClick={() => navigate(`/cadeiras/${subject.slug}`)}
                    className={cn(
                      "group flex w-full items-baseline gap-4 py-2 text-left transition-[padding,color] duration-300 ease-out",
                      index === safeIndex ? "pl-2 text-[hsl(var(--ink))]" : "text-muted-foreground hover:pl-2 hover:text-[hsl(var(--ink))]",
                    )}
                  >
                    <span className="t-num w-6 text-[14px] !text-inherit">{String(index + 1).padStart(2, '0')}</span>
                    <span className={cn("truncate text-[16px]", index === safeIndex && "font-medium")}>{subject.abbreviation || subject.name}</span>
                    <span className={cn("h-px flex-1 origin-left bg-primary transition-transform duration-500", index === safeIndex ? "scale-x-100" : "scale-x-0")} />
                  </button>
                </li>
              ))}
            </ol>

            <div className="order-1 min-w-0 lg:order-2">
              <Deck3D
                ariaLabel={language === 'pt' ? 'Cadeiras' : 'Courses'}
                items={filteredSubjects.map((subject, index) => ({
                  id: subject.slug,
                  label: subject.name,
                  face: <SubjectDeckFace subject={subject} index={index} />,
                }))}
                active={safeIndex}
                onActiveChange={setActiveIndex}
                onOpen={(slug) => navigate(`/cadeiras/${slug}`)}
                cardWidth={300}
                cardHeight={390}
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                <span className="t-num text-[18px]">{safeIndex + 1} / {filteredSubjects.length}</span>
                <button type="button" className="link-line text-[15px]" onClick={() => navigate(`/cadeiras/${current.slug}`)}>
                  {language === 'pt' ? 'Abrir' : 'Open'} <ChevronRight className="h-4 w-4" />
                </button>
                <button type="button" className="link-line text-[15px]" onClick={(e) => handleEditSubject(current, e)}>
                  <Edit className="h-3.5 w-3.5" /> {language === 'pt' ? 'Editar' : 'Edit'}
                </button>
                <button type="button" className="link-line text-[15px] !text-destructive" onClick={(e) => handleDeleteSubject(current.id, current.name, e)}>
                  <Trash2 className="h-3.5 w-3.5" /> {language === 'pt' ? 'Eliminar' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t hair pt-8">
            <p className="t-thin text-[48px] normal-case">{language === 'pt' ? 'Ainda não tens cadeiras' : 'No courses yet'}</p>
            <p className="mt-3 max-w-sm text-muted-foreground">{language === 'pt' ? 'Cria a primeira para começares a guardar notas, exames e presenças.' : 'Create your first one to start keeping notes, exams and attendance.'}</p>
            <button type="button" className="link-line mt-5 text-[15px]" onClick={() => setIsCreatingSubject(true)}>
              <Plus className="h-4 w-4" /> {language === 'pt' ? 'Criar primeira cadeira' : 'Create first course'}
            </button>
          </div>
        )}

        {/* Dialog for creating new subject */}
        <Dialog open={isCreatingSubject} onOpenChange={setIsCreatingSubject}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Cadeira</DialogTitle>
              <DialogDescription>
                Adiciona uma nova cadeira ao teu perfil.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="subject-name">Nome da cadeira *</Label>
                <Input
                  id="subject-name"
                  value={newSubjectData.name}
                  onChange={(e) => setNewSubjectData({ ...newSubjectData, name: e.target.value })}
                  placeholder="Ex: Análise Matemática I"
                />
              </div>
              <div>
                <Label htmlFor="subject-abbr">Abreviatura *</Label>
                <Input
                  id="subject-abbr"
                  value={newSubjectData.abbreviation}
                  onChange={(e) => setNewSubjectData({ ...newSubjectData, abbreviation: e.target.value })}
                  placeholder="Ex: AM1"
                />
              </div>
              <div>
                <Label htmlFor="subject-professor">Professor</Label>
                <Input
                  id="subject-professor"
                  value={newSubjectData.professor}
                  onChange={(e) => setNewSubjectData({ ...newSubjectData, professor: e.target.value })}
                  placeholder="Ex: Dr. João Silva"
                />
              </div>
              <div>
                <Label htmlFor="subject-min-attendance">Percentagem mínima de presenças</Label>
                <Input
                  id="subject-min-attendance"
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  value={newSubjectData.minAttendancePct}
                  onChange={(e) => setNewSubjectData({ ...newSubjectData, minAttendancePct: e.target.value })}
                  placeholder="Ex: 75"
                />
              </div>
              <div>
                <Label>Cor</Label>
                <p className="text-xs text-muted-foreground mt-1 mb-2">
                  {newSubjectData.color ? 'Cor personalizada' : 'Cor do tema (adapta-se ao tema atual)'}
                </p>
                <div className="space-y-2">
                  <ColorPicker
                    value={newSubjectData.color || themeColor}
                    onChange={(color) => setNewSubjectData({ ...newSubjectData, color })}
                  />
                  {newSubjectData.color && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setNewSubjectData({ ...newSubjectData, color: null })}
                    >
                      Usar cor do tema
                    </Button>
                  )}
                </div>
              </div>
              <Button onClick={handleCreateSubject} className="w-full" disabled={createSubject.isPending}>
                Criar Cadeira
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog for editing subject */}
        <Dialog open={!!editingSubject} onOpenChange={(open) => !open && setEditingSubject(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Cadeira</DialogTitle>
              <DialogDescription>
                Atualiza as informações da cadeira.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-subject-name">Nome da cadeira *</Label>
                <Input
                  id="edit-subject-name"
                  value={editSubjectData.name}
                  onChange={(e) => setEditSubjectData({ ...editSubjectData, name: e.target.value })}
                  placeholder="Ex: Análise Matemática I"
                />
              </div>
              <div>
                <Label htmlFor="edit-subject-abbr">Abreviatura *</Label>
                <Input
                  id="edit-subject-abbr"
                  value={editSubjectData.abbreviation}
                  onChange={(e) => setEditSubjectData({ ...editSubjectData, abbreviation: e.target.value })}
                  placeholder="Ex: AM1"
                />
              </div>
              <div>
                <Label htmlFor="edit-subject-professor">Professor</Label>
                <Input
                  id="edit-subject-professor"
                  value={editSubjectData.professor}
                  onChange={(e) => setEditSubjectData({ ...editSubjectData, professor: e.target.value })}
                  placeholder="Ex: Dr. João Silva"
                />
              </div>
              <div>
                <Label htmlFor="edit-subject-room">Sala</Label>
                <Input
                  id="edit-subject-room"
                  value={editSubjectData.room}
                  onChange={(e) => setEditSubjectData({ ...editSubjectData, room: e.target.value })}
                  placeholder="Ex: A2.01"
                />
              </div>
              <div>
                <Label htmlFor="edit-subject-min-attendance">Percentagem mínima de presenças</Label>
                <Input
                  id="edit-subject-min-attendance"
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  value={editSubjectData.minAttendancePct}
                  onChange={(e) => setEditSubjectData({ ...editSubjectData, minAttendancePct: e.target.value })}
                  placeholder="Ex: 75"
                />
              </div>
              <div>
                <Label>Cor</Label>
                <p className="text-xs text-muted-foreground mt-1 mb-2">
                  {editSubjectData.color ? 'Cor personalizada' : 'Cor do tema (adapta-se ao tema atual)'}
                </p>
                <div className="space-y-2">
                  <ColorPicker
                    value={editSubjectData.color || themeColor}
                    onChange={(color) => setEditSubjectData({ ...editSubjectData, color })}
                  />
                  {editSubjectData.color && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setEditSubjectData({ ...editSubjectData, color: null })}
                    >
                      Usar cor do tema
                    </Button>
                  )}
                </div>
              </div>
              <Button onClick={handleSaveSubject} className="w-full" disabled={updateSubject.isPending}>
                Guardar Alterações
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {confirmDialogJsx}
    </DashboardLayout>
  );
}
