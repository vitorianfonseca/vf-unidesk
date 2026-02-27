import { Card, CardContent } from '@/components/ui/card';
import { FileText, Brain, Dumbbell, Bot, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface AIPanelProps {
  noteId: string;
  subjectId?: string;
  noteContent: string;
  onOpenSummary: () => void;
  onOpenQuiz: () => void;
  onOpenExercises: () => void;
}

export function AIPanel({
  noteId,
  subjectId,
  noteContent,
  onOpenSummary,
  onOpenQuiz,
  onOpenExercises,
}: AIPanelProps) {

  const features = [
    {
      id: 'summary',
      title: 'Resumo Automático',
      description: 'Gera um resumo inteligente das tuas notas',
      icon: FileText,
      onClick: onOpenSummary,
    },
    {
      id: 'quiz',
      title: 'Gerar Quiz',
      description: 'Cria quizzes personalizados para testar conhecimentos',
      icon: Brain,
      onClick: onOpenQuiz,
    },
    {
      id: 'exercises',
      title: 'Exercícios Práticos',
      description: 'Gera exercícios baseados nos teus recursos',
      icon: Dumbbell,
      onClick: onOpenExercises,
    },
  ];

  const handleFeatureClick = () => {
    toast.info('Brevemente disponível ✨', {
      description: 'As funcionalidades de IA estão a ser preparadas.',
    });
  };

  return (
    <div className="space-y-4 p-4 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Bot className="h-4 w-4 text-foreground" />
        <h3 className="font-semibold text-sm">Assistente IA</h3>
        <span className="ml-auto text-xs font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">Em breve</span>
      </div>

      {/* Coming soon card */}
      <Card className="border-dashed border-border/60">
        <CardContent className="pt-6 pb-6 text-center">
          <div className="h-12 w-12 rounded-full bg-primary/8 flex items-center justify-center mx-auto mb-3">
            <Sparkles className="h-5 w-5 text-primary/50" />
          </div>
          <p className="text-xs font-semibold text-foreground/80 mb-1">
            Funcionalidades de IA em breve
          </p>
          <p className="text-xs text-muted-foreground/70 leading-relaxed">
            Resumos automáticos, quizzes e exercícios práticos gerados a partir das tuas notas.
          </p>
        </CardContent>
      </Card>

      {/* Feature cards — preview, coming soon */}
      <div className="space-y-2">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Card
              key={feature.id}
              className="cursor-pointer border opacity-60 hover:opacity-80 transition-opacity duration-150"
              onClick={handleFeatureClick}
            >
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-md bg-muted">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="font-medium text-xs">{feature.title}</h4>
                      <span className="text-[10px] font-medium text-muted-foreground bg-muted px-1 py-px rounded">Em breve</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
