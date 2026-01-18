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
import { Folder, Plus, Search, ChevronRight, MoreVertical, Trash2, Edit } from 'lucide-react';
import { useSubjects, useCreateSubject, useDeleteSubject, useUpdateSubject } from '@/hooks/use-subjects';
import { useToast } from '@/hooks/use-toast';
import type { Subject } from '@/types/subjects';

export default function Subjects() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingSubject, setIsCreatingSubject] = useState(false);
  const [newSubjectData, setNewSubjectData] = useState({
    name: '',
    abbreviation: '',
    code: '',
    professor: '',
    color: '#6366f1',
  });

  // Edit subject state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectData, setEditSubjectData] = useState({
    name: '',
    abbreviation: '',
    professor: '',
    room: '',
  });

  // Use real data from Supabase
  const { subjects, isLoading, error } = useSubjects();
  const createSubject = useCreateSubject();
  const deleteSubject = useDeleteSubject();
  const updateSubject = useUpdateSubject();

  // Debug logs
  console.log('Subjects Debug:', {
    isLoading,
    hasError: !!error,
    error: error,
    subjectsCount: subjects?.length || 0,
    subjects
  });

  const filteredSubjects = (subjects || []).filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.abbreviation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Show error if database tables don't exist
  // Exibir erro real do Supabase, mas permitir criar cadeira se for só "tabela vazia"
  if (error) {
    console.error('Erro ao buscar cadeiras:', error);
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-destructive mb-2">Erro ao carregar cadeiras</h2>
            <p className="text-muted-foreground mb-4">
              Ocorreu um erro ao tentar buscar as cadeiras.<br />
              <span className="text-destructive">{error.message}</span>
            </p>
            <Button onClick={() => setIsCreatingSubject(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar primeira cadeira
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

    try {
      await createSubject.mutateAsync(newSubjectData);

      toast({
        title: 'Cadeira criada',
        description: `A cadeira "${newSubjectData.name}" foi criada com sucesso.`,
      });

      setNewSubjectData({
        name: '',
        abbreviation: '',
        code: '',
        professor: '',
        color: '#6366f1',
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

    if (!confirm(`Tens a certeza que queres eliminar a cadeira "${subjectName}"? Esta ação não pode ser revertida.`)) {
      return;
    }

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
    });
  };

  const handleSaveSubject = async () => {
    if (!editingSubject) return;

    try {
      await updateSubject.mutateAsync({
        id: editingSubject.id,
        updates: {
          name: editSubjectData.name,
          abbreviation: editSubjectData.abbreviation,
          professor: editSubjectData.professor || null,
          room: editSubjectData.room || null,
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
        <div className="flex items-center justify-between">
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
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'pt' ? 'Pesquisar...' : 'Search...'}
                className="pl-9 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button onClick={() => setIsCreatingSubject(true)}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Nova Cadeira' : 'New Subject'}
            </Button>
          </div>
        </div>

        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubjects.map((subject, index) => (
              <Card
                key={subject.id}
                className="p-4 cursor-pointer hover:shadow-xl hover:border-l-[3px] hover:border-l-primary transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-gradient-to-br hover:from-card hover:to-primary/[0.02] group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
                onClick={() => navigate(`/cadeiras/${subject.id}`)}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm bg-secondary text-muted-foreground transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20 group-hover:text-foreground"
                  >
                    {(subject.abbreviation || subject.name).substring(0, 3).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{subject.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {subject.professor || <span className="italic opacity-60">Por preencher</span>}
                    </p>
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
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Folder className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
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
                <Label htmlFor="subject-code">Código</Label>
                <Input
                  id="subject-code"
                  value={newSubjectData.code}
                  onChange={(e) => setNewSubjectData({ ...newSubjectData, code: e.target.value })}
                  placeholder="Ex: MAT101"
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
              <Button onClick={handleCreateSubject} className="w-full">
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
              <Button onClick={handleSaveSubject} className="w-full">
                Guardar Alterações
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
