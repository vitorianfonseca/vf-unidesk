import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, Sparkles, Calendar, BookOpen, Target, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function StudyPlan() {
  const { language } = useLanguage();
  const [isGenerating, setIsGenerating] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [plan, setPlan] = useState<any>(null);

  const generatePlan = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setPlan({
        weeks: [
          { week: 1, subjects: ['AM1', 'P1'], focus: 'Integrais e Funções', hours: 20 },
          { week: 2, subjects: ['AL', 'F1'], focus: 'Matrizes e Circuitos', hours: 18 },
          { week: 3, subjects: ['AM1', 'IC'], focus: 'Revisão Geral', hours: 22 },
        ]
      });
      setIsGenerating(false);
      toast.success(language === 'pt' ? 'Plano gerado com sucesso!' : 'Plan generated successfully!');
    }, 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Plano de Estudos' : 'Study Plan'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'IA que cria o teu plano de estudos personalizado' : 'AI-powered personalized study plan'}
            </p>
          </div>
          <Button onClick={generatePlan} disabled={isGenerating}>
            {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            {language === 'pt' ? 'Gerar Plano com IA' : 'Generate AI Plan'}
          </Button>
        </div>

        {!plan ? (
          <Card className="p-12 text-center">
            <Brain className="h-16 w-16 mx-auto text-primary/50 mb-6" />
            <h2 className="text-xl font-semibold mb-2">
              {language === 'pt' ? 'Cria o teu plano de estudos' : 'Create your study plan'}
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              {language === 'pt' 
                ? 'A IA vai analisar as tuas cadeiras, exames, notas e materiais para criar um plano personalizado.'
                : 'AI will analyze your subjects, exams, grades and materials to create a personalized plan.'
              }
            </p>
            <Button size="lg" onClick={generatePlan} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
              {language === 'pt' ? 'Começar' : 'Get Started'}
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {plan.weeks.map((week: any) => (
              <Card key={week.week} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{language === 'pt' ? `Semana ${week.week}` : `Week ${week.week}`}</h3>
                    <p className="text-sm text-muted-foreground">{week.focus}</p>
                    <div className="flex gap-2 mt-2">
                      {week.subjects.map((s: string) => (
                        <Badge key={s} variant="secondary">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{week.hours}h</p>
                    <p className="text-xs text-muted-foreground">{language === 'pt' ? 'recomendadas' : 'recommended'}</p>
                  </div>
                </div>
              </Card>
            ))}
            <Button className="w-full" variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Aplicar ao Calendário' : 'Apply to Calendar'}
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
