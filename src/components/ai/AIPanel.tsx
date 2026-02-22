import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Brain, Dumbbell, ChevronRight, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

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

  const isNoteEmpty = !noteContent || noteContent.trim().length < 50;

  return (
    <div className="space-y-4 p-4 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Bot className="h-4 w-4 text-foreground" />
        <h3 className="font-semibold text-sm">Assistente IA</h3>
      </div>

      {/* Empty state */}
      {isNoteEmpty && (
        <Card className="border-dashed border-border/60">
          <CardContent className="pt-6 pb-6 text-center">
            <div className="h-12 w-12 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-3">
              <Bot className="h-6 w-6 text-primary/40" />
            </div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              Ainda sem conteúdo
            </p>
            <p className="text-[11px] text-muted-foreground/70">
              Adiciona notas para aceder às ferramentas de IA
            </p>
          </CardContent>
        </Card>
      )}

      {/* Feature cards */}
      {!isNoteEmpty && (
        <div className="space-y-2">
          {features.map((feature) => {
            const Icon = feature.icon;
            const isHovered = hoveredCard === feature.id;

            return (
              <Card
                key={feature.id}
                className={cn(
                  'cursor-pointer transition-all duration-200 border',
                  'hover:border-primary/50 hover:bg-secondary/60 hover:shadow-sm',
                  'active:scale-[0.98]',
                  isHovered && 'border-primary/50 bg-secondary/60 shadow-sm'
                )}
                onMouseEnter={() => setHoveredCard(feature.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={feature.onClick}
              >
                <CardContent className="p-3 cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-1.5 rounded-md transition-colors duration-200",
                      isHovered ? "bg-primary/10" : "bg-muted"
                    )}>
                      <Icon className={cn(
                        "h-4 w-4 transition-colors duration-200",
                        isHovered ? "text-primary" : "text-foreground"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-xs mb-0.5">{feature.title}</h4>
                      <p className="text-[11px] text-muted-foreground line-clamp-2">
                        {feature.description}
                      </p>
                    </div>
                    <ChevronRight
                      className={cn(
                        'h-4 w-4 text-muted-foreground transition-all duration-200 shrink-0',
                        isHovered && 'translate-x-1 text-primary'
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
