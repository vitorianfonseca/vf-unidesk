import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SubjectsHero } from '@/components/subjects/SubjectsHero';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Folder, Plus, Search, ChevronRight, MoreVertical, Trash2, Edit, FileText, GraduationCap, GripVertical } from 'lucide-react';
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

function SubjectCardStats({ subjectId }: { subjectId: string }) {
  const { data: notes = [] } = useSubjectNotes(subjectId);
  const { subjectAverage } = useSubjectGrades(subjectId);

  if (notes.length === 0 && subjectAverage === null) return null;

  return (
    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
      {notes.length > 0 && (
        <span className="flex items-center gap-1">
          <FileText className="h-3 w-3" />
          {notes.length} {notes.length === 1 ? 'nota' : 'notas'}
        </span>
      )}
      {subjectAverage !== null && (
        <span className={cn(
          "flex items-center gap-1 font-medium",
          subjectAverage >= 10 ? "text-green-600" : "text-red-500"
        )}>
          <GraduationCap className="h-3 w-3" />
          {subjectAverage.toFixed(1)} val
        </span>
      )}
    </div>
  );
}

export default function Subjects() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { confirm, confirmDialogJsx } = useConfirmDialog();
  const { resolvedTheme } = useTheme();
  const { colorTheme, customColor } = useColorTheme();

  const [searchQuery, setSearchQuery] = useState('');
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
      <SubjectsHero />
      <div className="space-y-4 animate-fade-in">
        {/* Info bar with count and actions */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{subjects?.length || 0}</span>
            <span>{language === 'pt' ? (subjects?.length === 1 ? 'cadeira' : 'cadeiras') : (subjects?.length === 1 ? 'subject' : 'subjects')}</span>
            {searchQuery && (
              <>
                <span>•</span>
                <span>{filteredSubjects.length} {language === 'pt' ? 'resultados' : 'results'}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'pt' ? 'Pesquisar...' : 'Search...'}
                className="pl-9 w-full sm:w-56"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={() => setIsCreatingSubject(true)} className="shrink-0">
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Nova Cadeira' : 'New Subject'}
            </Button>
          </div>
        </div>

        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubjects.map((subject, index) => {
              const subjectColor = subject.color || themeColor;
              return (
              <Card
                key={subject.id}
                draggable
                onDragStart={(e) => handleSubjectDragStart(e, subject.id)}
                onDragOver={(e) => handleSubjectDragOver(e, subject.id)}
                onDragEnd={handleSubjectDragEnd}
                className="p-4 group animate-fade-in transition-[box-shadow,background-color,border-color,transform] duration-200 ease-out hover:shadow-md hover:bg-muted hover:-translate-y-0.5"
                style={{
                  animationDelay: `${index * 30}ms`,
                  animationFillMode: 'backwards',
                  borderLeft: `3px solid ${subjectColor}`,
                  opacity: draggedId === subject.id ? 0.4 : 1,
                }}
                onClick={() => navigate(`/cadeiras/${subject.slug}`)}
              >
                <div className="flex items-start gap-3">
                  <GripVertical className="h-4 w-4 shrink-0 mt-1 text-muted-foreground/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" onClick={e => e.stopPropagation()} />
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300 group-hover:scale-110 bg-secondary text-muted-foreground"
                  >
                    {(subject.abbreviation || subject.name).substring(0, 3).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{subject.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {subject.professor || <span className="italic opacity-60">Por preencher</span>}
                    </p>
                    <SubjectCardStats subjectId={subject.id} />
                  </div>
                  <div className="flex items-center gap-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => handleEditSubject(subject, e)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => handleDeleteSubject(subject.id, subject.name, e)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center animate-fade-in">
            <Folder className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4 animate-bounce-in" />
            <p className="text-muted-foreground mb-2">
              {searchQuery
                ? 'Nenhuma cadeira encontrada'
                : 'Ainda não tens cadeiras'}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-4">
              {searchQuery
                ? 'Tenta outro termo de pesquisa'
                : 'Cria a tua primeira cadeira para começar'}
            </p>
            {!searchQuery && (
              <Button onClick={() => setIsCreatingSubject(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar primeira cadeira
              </Button>
            )}
          </Card>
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
