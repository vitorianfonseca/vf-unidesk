import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { onboardingSchema } from '@/schemas/onboarding.schema';
import type { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ChevronRight, ChevronLeft, GraduationCap, Building2, Calendar, Loader2, Sparkles } from 'lucide-react';
import { ManualSubjectsAdder, ManualSubject } from '@/components/onboarding/ManualSubjectsAdder';
import { useCreateSubject } from '@/hooks/use-subjects';
import {
  useInstituicoes,
  useCursosPorInstituicao,
  useCadeirasAteAnoSemestre,
  useCriarCadeirasUtilizador
} from '@/hooks/use-institutions';
import type { Instituicao } from '@/types/institutions';
import { logger } from '@/lib/logger';

type OnboardingFormData = z.infer<typeof onboardingSchema>;

export default function Onboarding() {
  const { user, loading: authLoading } = useAuth();
  const { profile, updateProfile, loading: profileLoading } = useProfile();
  const navigate = useNavigate();
  const createSubjectMutation = useCreateSubject();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [savingSubjectCode, setSavingSubjectCode] = useState<string | null>(null);
  const [manualSubjects, setManualSubjects] = useState<ManualSubject[]>([]);

  // React Hook Form with Zod validation
  const form = useForm<OnboardingFormData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      institutionId: '',
      institutionName: '',
      courseId: '',
      courseName: '',
      academicYear: '',
      currentSemester: '',
    },
    mode: 'onChange',
  });

  const formData = form.watch();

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

  const handleNext = async () => {
    // Step-by-step validation
    let fieldsToValidate: (keyof OnboardingFormData)[] = [];

    if (step === 1) {
      fieldsToValidate = ['institutionId', 'institutionName'];
    } else if (step === 2) {
      // Course is optional, so no validation needed
      fieldsToValidate = [];
    } else if (step === 3) {
      // Academic year and semester are optional
      fieldsToValidate = [];
    }

    if (fieldsToValidate.length > 0) {
      const isValid = await form.trigger(fieldsToValidate);
      if (!isValid) {
        return;
      }
    }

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
    form.setValue('institutionId', institutionId, { shouldValidate: true });
    form.setValue('institutionName', instituicao?.name || '', { shouldValidate: true });
    // Reset course when institution changes
    form.setValue('courseId', '');
    form.setValue('courseName', '');
  };

  const handleCourseSelect = (courseId: string) => {
    const curso = cursos?.find(c => c.id === courseId);
    form.setValue('courseId', courseId);
    form.setValue('courseName', curso?.name || '');
  };

  const handleComplete = form.handleSubmit(async (data) => {
    if (!user) return;

    setSaving(true);

    try {
      // 1. Update profile
      const { error } = await updateProfile({
        university: data.institutionName || null,
        course: data.courseName || null,
        academic_year: data.academicYear ? parseInt(data.academicYear) : null,
        current_semester: data.currentSemester ? parseInt(data.currentSemester) : null,
        onboarding_completed: true,
      });

      if (error) {
        throw error;
      }

      // 2. Criar cadeiras do plano curricular se curso selecionado
      if (data.courseId && data.academicYear && data.currentSemester) {
        try {
          await criarCadeiras.mutateAsync({
            userId: user.id,
            courseId: data.courseId,
            currentYear: parseInt(data.academicYear),
            currentSemester: parseInt(data.currentSemester),
          });
        } catch (subjectError) {
          logger.error('Erro ao criar cadeiras do plano', subjectError);
        }
      }

      // 3. Criar cadeiras manuais
      if (manualSubjects.length > 0) {
        let savedCount = 0;
        for (const subject of manualSubjects) {
          if (subject.id) continue; // Já foi guardada

          try {
            setSavingSubjectCode(subject.code);
            await createSubjectMutation.mutateAsync({
              name: subject.name,
              abbreviation: subject.abbreviation,
              code: subject.code,
              academic_year: data.academicYear || null,
              semester: data.currentSemester ? parseInt(data.currentSemester) : null,
            });
            savedCount++;
            // Update the subject with saved status
            setManualSubjects(prev =>
              prev.map(s => s.code === subject.code ? { ...s, id: 'saved' } : s)
            );
          } catch (err) {
            logger.error('Erro ao criar cadeira manual', { subject: subject.name, error: err });
          }
        }
        if (savedCount > 0) {
          toast.success(`${savedCount} cadeira${savedCount > 1 ? 's' : ''} criada${savedCount > 1 ? 's' : ''} com sucesso!`);
        }
      } else {
        toast.success('Perfil configurado com sucesso!');
      }

      setSavingSubjectCode(null);
      window.location.href = '/';
    } catch (err) {
      toast.error('Erro ao guardar informações');
      logger.error('Erro ao guardar informações', err);
    } finally {
      setSaving(false);
      setSavingSubjectCode(null);
    }
  });

  const handleSkip = async () => {
    setSaving(true);
    await updateProfile({ onboarding_completed: true });
    navigate('/');
    setSaving(false);
  };

  // Agrupar instituições por tipo
  const gruposInstituicoes = instituicoes?.reduce((acc, inst) => {
    const label = inst.type || 'Outras';
    if (!acc[label]) acc[label] = [];
    acc[label].push(inst);
    return acc;
  }, {} as Record<string, Instituicao[]>);

  // Calcular número de anos do curso selecionado
  const selectedCourse = cursos?.find(c => c.id === formData.courseId);
  const getCourseDurationYears = (): number => {
    if (!selectedCourse) return 3; // default
    // Usar duration_semesters se disponível
    if (selectedCourse.duration_semesters) {
      return Math.ceil(selectedCourse.duration_semesters / 2);
    }
    // Fallback baseado no degree_level
    switch (selectedCourse.degree_level) {
      case 'Licenciatura': return 3;
      case 'Mestrado': return 2;
      case 'Mestrado Integrado': return 5;
      case 'Doutoramento': return 4;
      default: return 3;
    }
  };
  const courseDurationYears = getCourseDurationYears();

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
                    <SelectTrigger className={form.formState.errors.institutionId ? 'border-destructive' : ''}>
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
                                  <span className="font-medium">{inst.abbreviation}</span>
                                  <span className="opacity-60">– {inst.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </div>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.institutionId && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.institutionId.message}
                    </p>
                  )}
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
                  <SelectTrigger className={form.formState.errors.courseId ? 'border-destructive' : ''}>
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
                            {curso.code && <span className="font-medium">{curso.code}</span>}
                            <span>{curso.name}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {form.formState.errors.courseId && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.courseId.message}
                  </p>
                )}

                {formData.courseId && cursos?.find(c => c.id === formData.courseId) && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {cursos.find(c => c.id === formData.courseId)?.degree_level === 'Licenciatura' && '📚 Licenciatura - 3 anos'}
                    {cursos.find(c => c.id === formData.courseId)?.degree_level === 'Mestrado Integrado' && '📚 Mestrado Integrado - 5 anos'}
                    {cursos.find(c => c.id === formData.courseId)?.degree_level === 'Mestrado' && '📚 Mestrado - 2 anos'}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Ano</Label>
                  <Select
                    value={formData.academicYear}
                    onValueChange={(value) => form.setValue('academicYear', value)}
                  >
                    <SelectTrigger className={form.formState.errors.academicYear ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: courseDurationYears }, (_, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {i + 1}º Ano
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.academicYear && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.academicYear.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Semestre</Label>
                  <Select
                    value={formData.currentSemester}
                    onValueChange={(value) => form.setValue('currentSemester', value)}
                  >
                    <SelectTrigger className={form.formState.errors.currentSemester ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Semestre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1º Semestre</SelectItem>
                      <SelectItem value="2">2º Semestre</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.currentSemester && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.currentSemester.message}
                    </p>
                  )}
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
                  <span className="font-medium text-right max-w-[200px] truncate">{formData.institutionName || 'Não selecionada'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Curso:</span>
                  <span className="font-medium text-right max-w-[200px] truncate">{formData.courseName || 'Não selecionado'}</span>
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

              {/* Adicionar cadeiras manuais */}
              <ManualSubjectsAdder
                subjects={manualSubjects}
                onSubjectsChange={setManualSubjects}
                loading={saving}
                savingId={savingSubjectCode}
              />

              {manualSubjects.length === 0 && (
                <p className="text-xs text-muted-foreground text-center">
                  Podes adicionar cadeiras agora ou mais tarde na dashboard
                </p>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 pt-6 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <div>
                {step > 1 ? (
                  <Button variant="ghost" onClick={handleBack}>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Voltar
                  </Button>
                ) : (
                  <div />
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

            <div className="text-center">
              <button
                type="button"
                onClick={handleSkip}
                disabled={saving}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                Saltar configuração
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
