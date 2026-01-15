import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ChevronRight, ChevronLeft, GraduationCap, Building2, Calendar, BookOpen, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  useInstituicoes, 
  useCursosPorInstituicao, 
  useCadeirasAteAnoSemestre,
  useCriarCadeirasUtilizador 
} from '@/hooks/use-institutions';
import type { Instituicao } from '@/types/institutions';

export default function Onboarding() {
  const { user, loading: authLoading } = useAuth();
  const { profile, updateProfile, loading: profileLoading } = useProfile();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    institutionId: '',
    institutionName: '',
    studentNumber: '',
    courseId: '',
    courseName: '',
    academicYear: '',
    currentSemester: '',
  });

  // Buscar instituições
  const { data: instituicoes, isLoading: loadingInstituicoes } = useInstituicoes();
  
  // Buscar cursos quando instituição é selecionada
  const { data: cursos, isLoading: loadingCursos } = useCursosPorInstituicao(
    formData.institutionId || undefined
  );
  
  // Preview das cadeiras até ao ano/semestre selecionado
  const { data: previewCadeiras } = useCadeirasAteAnoSemestre(
    formData.courseId || undefined,
    formData.academicYear ? parseInt(formData.academicYear) : undefined,
    formData.currentSemester ? (parseInt(formData.currentSemester) as 1 | 2) : undefined
  );
  
  // Mutation para criar cadeiras
  const criarCadeiras = useCriarCadeirasUtilizador();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile?.onboarding_completed) {
      navigate('/');
    }
  }, [profile, navigate]);

  const totalSteps = 4;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleInstitutionSelect = (institutionId: string) => {
    const instituicao = instituicoes?.find(i => i.id === institutionId);
    setFormData({ 
      ...formData, 
      institutionId, 
      institutionName: instituicao?.nome || '',
      courseId: '',
      courseName: '',
    });
  };

  const handleCourseSelect = (courseId: string) => {
    const curso = cursos?.find(c => c.id === courseId);
    setFormData({ 
      ...formData, 
      courseId, 
      courseName: curso?.nome || '',
    });
  };

  const handleComplete = async () => {
    if (!user) return;
    
    setSaving(true);
    
    try {
      // 1. Update profile
      const { error } = await updateProfile({
        university: formData.institutionName || null,
        student_number: formData.studentNumber || null,
        course: formData.courseName || null,
        academic_year: formData.academicYear ? parseInt(formData.academicYear) : null,
        current_semester: formData.currentSemester ? parseInt(formData.currentSemester) : null,
        onboarding_completed: true,
      });

      if (error) {
        throw error;
      }

      // 2. Criar cadeiras se curso selecionado
      if (formData.courseId && formData.academicYear && formData.currentSemester) {
        try {
          await criarCadeiras.mutateAsync({
            userId: user.id,
            cursoId: formData.courseId,
            anoCurricular: parseInt(formData.academicYear),
            semestreAtual: parseInt(formData.currentSemester) as 1 | 2,
          });
          toast.success('Perfil e cadeiras configurados com sucesso!');
        } catch (subjectError) {
          console.error('Erro ao criar cadeiras:', subjectError);
          toast.success('Perfil configurado! (Cadeiras serão adicionadas manualmente)');
        }
      } else {
        toast.success('Perfil configurado com sucesso!');
      }
      
      navigate('/');
    } catch (err) {
      toast.error('Erro ao guardar informações');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    setSaving(true);
    await updateProfile({ onboarding_completed: true });
    navigate('/');
    setSaving(false);
  };

  // Agrupar instituições por tipo
  const gruposInstituicoes = instituicoes?.reduce((acc, inst) => {
    const label = inst.tipo || 'Outras';
    if (!acc[label]) acc[label] = [];
    acc[label].push(inst);
    return acc;
  }, {} as Record<string, Instituicao[]>);

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">A carregar...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Gradient Mesh Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute w-[900px] h-[900px] -top-[300px] -right-[100px] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.25) 0%, hsl(62 91% 47% / 0.08) 40%, transparent 70%)`,
          }}
        />
        <div 
          className="absolute w-[700px] h-[700px] -bottom-[200px] -left-[100px] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.2) 0%, hsl(62 91% 47% / 0.05) 40%, transparent 70%)`,
            animationDelay: '-10s',
            animationDirection: 'reverse',
          }}
        />
        <div 
          className="absolute w-[500px] h-[500px] top-[20%] right-[10%] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.15) 0%, transparent 60%)`,
            animationDelay: '-5s',
            animationDuration: '25s',
          }}
        />
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Unidesk</h1>
          <p className="text-muted-foreground mt-2">
            Vamos personalizar a tua experiência
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i + 1 <= step ? 'w-8 bg-primary' : 'w-2 bg-muted'
              }`}
            />
          ))}
        </div>

        <Card className="p-6 shadow-lg border-border/50">
          {/* Step 1: Institution */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Instituição</h2>
                  <p className="text-sm text-muted-foreground">Onde estudas?</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Universidade / Politécnico</Label>
                  <Select
                    value={formData.institutionId}
                    onValueChange={handleInstitutionSelect}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingInstituicoes ? "A carregar..." : "Seleciona a tua instituição"} />
                    </SelectTrigger>
                    <SelectContent className="max-h-80">
                      {loadingInstituicoes ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        </div>
                      ) : (
                        gruposInstituicoes && Object.entries(gruposInstituicoes).map(([grupo, lista]) => (
                          <div key={grupo}>
                            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              {grupo}
                            </div>
                            {lista.map((inst) => (
                              <SelectItem key={inst.id} value={inst.id}>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{inst.sigla}</span>
                                  <span className="text-muted-foreground">- {inst.nome}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </div>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Número de Estudante</Label>
                  <Input
                    placeholder="Ex: 2021012345"
                    value={formData.studentNumber}
                    onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Course */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Curso</h2>
                  <p className="text-sm text-muted-foreground">Qual é o teu curso?</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Curso</Label>
                <Select
                  value={formData.courseId}
                  onValueChange={handleCourseSelect}
                  disabled={!formData.institutionId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={
                      !formData.institutionId 
                        ? "Seleciona primeiro a instituição" 
                        : loadingCursos 
                          ? "A carregar cursos..." 
                          : "Seleciona o teu curso"
                    } />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {loadingCursos ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    ) : cursos?.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground text-sm">
                        Nenhum curso disponível para esta instituição
                      </div>
                    ) : (
                      cursos?.map((curso) => (
                        <SelectItem key={curso.id} value={curso.id}>
                          <div className="flex items-center gap-2">
                            {curso.codigo_curso && <span className="font-medium">{curso.codigo_curso}</span>}
                            <span>{curso.nome}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                
                {formData.courseId && cursos?.find(c => c.id === formData.courseId) && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {cursos.find(c => c.id === formData.courseId)?.grau === 'Licenciatura' && '📚 Licenciatura - 3 anos'}
                    {cursos.find(c => c.id === formData.courseId)?.grau === 'Mestrado Integrado' && '📚 Mestrado Integrado - 5 anos'}
                    {cursos.find(c => c.id === formData.courseId)?.grau === 'Mestrado' && '📚 Mestrado - 2 anos'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Academic Year */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Ano Letivo</h2>
                  <p className="text-sm text-muted-foreground">Em que ano e semestre estás?</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Ano</Label>
                  <Select
                    value={formData.academicYear}
                    onValueChange={(value) => setFormData({ ...formData, academicYear: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1º Ano</SelectItem>
                      <SelectItem value="2">2º Ano</SelectItem>
                      <SelectItem value="3">3º Ano</SelectItem>
                      <SelectItem value="4">4º Ano</SelectItem>
                      <SelectItem value="5">5º Ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Semestre</Label>
                  <Select
                    value={formData.currentSemester}
                    onValueChange={(value) => setFormData({ ...formData, currentSemester: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Semestre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1º Semestre</SelectItem>
                      <SelectItem value="2">2º Semestre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation & Preview */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Confirmação</h2>
                  <p className="text-sm text-muted-foreground">Revê as tuas escolhas</p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-muted/50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Instituição:</span>
                  <span className="font-medium">{formData.institutionName || 'Não selecionada'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Curso:</span>
                  <span className="font-medium">{formData.courseName || 'Não selecionado'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ano/Semestre:</span>
                  <span className="font-medium">
                    {formData.academicYear && formData.currentSemester 
                      ? `${formData.academicYear}º Ano, ${formData.currentSemester}º Semestre`
                      : 'Não selecionado'}
                  </span>
                </div>
              </div>

              {/* Preview das cadeiras */}
              {previewCadeiras && previewCadeiras.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Cadeiras que serão criadas ({previewCadeiras.length}):
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                    {previewCadeiras.map((cadeira) => (
                      <div 
                        key={cadeira.id}
                        className="text-xs px-3 py-2 rounded-lg bg-secondary/50 text-foreground truncate"
                        title={cadeira.nome}
                      >
                        {cadeira.codigo && <span className="font-semibold">{cadeira.codigo} - </span>}
                        {cadeira.nome}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ✨ Estas cadeiras serão adicionadas automaticamente ao teu Unidesk
                  </p>
                </div>
              )}

              {formData.courseId && !previewCadeiras?.length && formData.academicYear && formData.currentSemester && (
                <div className="text-sm text-muted-foreground text-center py-4">
                  O plano curricular deste curso ainda não está disponível.
                  <br />
                  Podes adicionar cadeiras manualmente depois.
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <div>
              {step > 1 ? (
                <Button variant="ghost" onClick={handleBack}>
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Voltar
                </Button>
              ) : (
                <Button variant="ghost" onClick={handleSkip} disabled={saving}>
                  Saltar
                </Button>
              )}
            </div>

            <div>
              {step < totalSteps ? (
                <Button onClick={handleNext}>
                  Seguinte
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={handleComplete} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      A guardar...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Começar
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
