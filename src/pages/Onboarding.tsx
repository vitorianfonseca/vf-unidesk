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
import { ChevronRight, ChevronLeft, GraduationCap, Building2, Calendar } from 'lucide-react';

const universities = [
  'Universidade de Lisboa',
  'Universidade do Porto',
  'Universidade de Coimbra',
  'Universidade Nova de Lisboa',
  'Universidade do Minho',
  'Universidade de Aveiro',
  'ISCTE - Instituto Universitário de Lisboa',
  'Universidade Católica Portuguesa',
  'Instituto Politécnico de Lisboa',
  'Instituto Politécnico do Porto',
  'Instituto Politécnico de Coimbra',
  'Instituto Politécnico de Setúbal',
  'Instituto Politécnico de Leiria',
  'Instituto Politécnico de Santarém',
  'Instituto Politécnico de Viana do Castelo',
  'Instituto Politécnico de Bragança',
  'Instituto Politécnico de Beja',
  'Instituto Politécnico de Castelo Branco',
  'Instituto Politécnico de Tomar',
  'Instituto Politécnico de Portalegre',
  'Outra',
];

const courses = [
  'Engenharia Informática',
  'Engenharia Eletrotécnica',
  'Engenharia Mecânica',
  'Engenharia Civil',
  'Medicina',
  'Direito',
  'Economia',
  'Gestão',
  'Psicologia',
  'Arquitetura',
  'Design',
  'Outro',
];

export default function Onboarding() {
  const { user, loading: authLoading } = useAuth();
  const { profile, updateProfile, loading: profileLoading } = useProfile();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    university: '',
    studentNumber: '',
    course: '',
    academicYear: '',
    currentSemester: '',
  });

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

  const totalSteps = 3;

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

  const handleComplete = async () => {
    setSaving(true);
    
    const { error } = await updateProfile({
      university: formData.university || null,
      student_number: formData.studentNumber || null,
      course: formData.course || null,
      academic_year: formData.academicYear ? parseInt(formData.academicYear) : null,
      current_semester: formData.currentSemester ? parseInt(formData.currentSemester) : null,
      onboarding_completed: true,
    });

    if (error) {
      toast.error('Erro ao guardar informações');
    } else {
      toast.success('Perfil configurado com sucesso!');
      navigate('/');
    }
    
    setSaving(false);
  };

  const handleSkip = async () => {
    setSaving(true);
    await updateProfile({ onboarding_completed: true });
    navigate('/');
    setSaving(false);
  };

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
          {/* Step 1: University */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Universidade</h2>
                  <p className="text-sm text-muted-foreground">Onde estudas?</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Universidade</Label>
                  <Select
                    value={formData.university}
                    onValueChange={(value) => setFormData({ ...formData, university: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleciona a tua universidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {universities.map((uni) => (
                        <SelectItem key={uni} value={uni}>{uni}</SelectItem>
                      ))}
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
                <div className="p-2 rounded-lg bg-primary/10">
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
                  value={formData.course}
                  onValueChange={(value) => setFormData({ ...formData, course: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleciona o teu curso" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course} value={course}>{course}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 3: Academic Year */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Ano Letivo</h2>
                  <p className="text-sm text-muted-foreground">Em que ano estás?</p>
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
                  {saving ? 'A guardar...' : 'Concluir'}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
