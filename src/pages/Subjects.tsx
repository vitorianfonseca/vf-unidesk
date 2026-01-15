import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Folder, FileText, Plus, Search, ChevronRight, StickyNote, MoreVertical, Trash2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSubjects, useCreateSubject, useDeleteSubject } from '@/hooks/use-subjects';
import { useToast } from '@/hooks/use-toast';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';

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

  // Use real data from Supabase
  const { subjects, isLoading, error } = useSubjects();
  const createSubject = useCreateSubject();
  const deleteSubject = useDeleteSubject();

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
    } catch (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível eliminar a cadeira.',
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
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Cadeiras' : 'Subjects'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Organiza notas, ficheiros e apontamentos' : 'Organize notes, files and materials'}
            </p>
          </div>
          <div className="flex gap-2">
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
                onClick={() => navigate(`/cadeiras/detalhe?code=${subject.code || subject.abbreviation}`)}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm bg-secondary text-muted-foreground transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/10 group-hover:text-primary"
                  >
                    {subject.abbreviation.substring(0, 3).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{subject.name}</h3>
                    {subject.professor && (
                      <p className="text-xs text-muted-foreground mt-1">{subject.professor}</p>
                    )}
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
      </div>
    </DashboardLayout>
  );
}
