import { useState } from "react";
import { ArrowRight, BookOpen, Plus } from "lucide-react";
import { CourseCard } from "./CourseCard";
import { useLanguage } from "@/hooks/useLanguage";
import { useSubjects, useUpdateSubject, useDeleteSubject } from "@/hooks/use-subjects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import type { Subject } from "@/types/subjects";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";

export function CoursesSection() {
  const { t, language } = useLanguage();
  const { subjects, isLoading } = useSubjects();
  const updateSubject = useUpdateSubject();
  const deleteSubject = useDeleteSubject();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { confirm, confirmDialogJsx } = useConfirmDialog();

  // Edit subject state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectData, setEditSubjectData] = useState({
    name: '',
    abbreviation: '',
    professor: '',
    room: '',
  });

  // Todas as cadeiras, deslizáveis na horizontal — cortar em 4 escondia as restantes
  const displaySubjects = subjects ?? [];

  const handleEditSubject = (subject: Subject) => {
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

  const handleDeleteSubject = async (subject: Subject) => {
    const confirmed = await confirm({
      title: 'Eliminar cadeira',
      description: `Tens a certeza que queres eliminar a cadeira "${subject.name}"? Esta ação não pode ser revertida.`,
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteSubject.mutateAsync(subject.id);
      toast({
        title: 'Cadeira eliminada',
        description: `A cadeira "${subject.name}" foi eliminada com sucesso.`,
      });
    } catch {
      toast({
        title: 'Erro',
        description: 'Não foi possível eliminar a cadeira.',
        variant: 'destructive',
      });
    }
  };

  return (
    <section className="mb-8 animate-fade-in" style={{ animationDelay: "150ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.enrolledCourses')}</h2>
        </div>
        <a href="/cadeiras" onClick={(e) => { e.preventDefault(); navigate('/cadeiras'); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAll')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-x-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex-none w-72 h-32 rounded-xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      ) : displaySubjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border border-border/50 bg-card">
          <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center mb-4">
            {language === 'pt' ? 'Ainda não tens cadeiras adicionadas' : 'No courses added yet'}
          </p>
          <Button onClick={() => navigate('/cadeiras')} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Cadeira' : 'Add Course'}
          </Button>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-3 -mb-1 pt-2 -mt-2 snap-x snap-mandatory [scrollbar-width:thin]">
          {displaySubjects.map((subject, index) => (
            <a key={subject.id} href={`/cadeiras/${subject.slug}`} style={{ textDecoration: 'none' }} className="flex-none w-72 snap-start">
              <CourseCard
                name={subject.name}
                code={subject.abbreviation || subject.name.substring(0, 3).toUpperCase()}
                professor={subject.professor}
                room={subject.room}
                delay={100 + index * 50}
                onEdit={() => handleEditSubject(subject)}
                onDelete={() => handleDeleteSubject(subject)}
              />
            </a>
          ))}
        </div>
      )}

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
              <Label htmlFor="edit-course-name">Nome da cadeira *</Label>
              <Input
                id="edit-course-name"
                value={editSubjectData.name}
                onChange={(e) => setEditSubjectData({ ...editSubjectData, name: e.target.value })}
                placeholder="Ex: Análise Matemática I"
              />
            </div>
            <div>
              <Label htmlFor="edit-course-abbr">Abreviatura *</Label>
              <Input
                id="edit-course-abbr"
                value={editSubjectData.abbreviation}
                onChange={(e) => setEditSubjectData({ ...editSubjectData, abbreviation: e.target.value })}
                placeholder="Ex: AM1"
              />
            </div>
            <div>
              <Label htmlFor="edit-course-professor">Professor</Label>
              <Input
                id="edit-course-professor"
                value={editSubjectData.professor}
                onChange={(e) => setEditSubjectData({ ...editSubjectData, professor: e.target.value })}
                placeholder="Ex: Dr. João Silva"
              />
            </div>
            <div>
              <Label htmlFor="edit-course-room">Sala</Label>
              <Input
                id="edit-course-room"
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
      {confirmDialogJsx}
    </section>
  );
}
