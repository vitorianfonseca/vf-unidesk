import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Loader2, Brain, Zap, Clock } from 'lucide-react';
import { useGenerateQuiz } from '@/hooks/use-ai-quiz';
import type { QuizDifficulty, QuestionType, CorrectionMode } from '@/types/ai.types';
import { cn } from '@/lib/utils';

interface QuizGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  noteId: string;
  subjectId?: string;
  noteContent: string;
  onQuizGenerated?: (quizId: string) => void;
}

export function QuizGenerator({
  open,
  onOpenChange,
  noteId,
  subjectId,
  noteContent,
  onQuizGenerated,
}: QuizGeneratorProps) {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(['multiple_choice']);
  const [correctionMode, setCorrectionMode] = useState<CorrectionMode>('end');

  const generateMutation = useGenerateQuiz();

  const handleGenerate = async () => {
    const quiz = await generateMutation.mutateAsync({
      noteId,
      subjectId,
      noteContent,
      options: {
        difficulty,
        questionCount,
        questionTypes,
        correctionMode,
      },
    });

    if (onQuizGenerated) {
      onQuizGenerated(quiz.id);
    }
    onOpenChange(false);
  };

  const toggleQuestionType = (type: QuestionType) => {
    if (questionTypes.includes(type)) {
      if (questionTypes.length > 1) {
        setQuestionTypes(questionTypes.filter((t) => t !== type));
      }
    } else {
      setQuestionTypes([...questionTypes, type]);
    }
  };

  const difficultyOptions = [
    {
      value: 'easy' as const,
      label: 'Fácil',
      description: 'Conceitos básicos',
    },
    {
      value: 'medium' as const,
      label: 'Médio',
      description: 'Conhecimento geral',
    },
    {
      value: 'hard' as const,
      label: 'Difícil',
      description: 'Análise profunda',
    },
  ];

  const questionTypeOptions = [
    {
      value: 'multiple_choice' as const,
      label: 'Escolha Múltipla',
      description: '4 opções, 1 correta',
    },
    {
      value: 'true_false' as const,
      label: 'Verdadeiro/Falso',
      description: 'Afirmações simples',
    },
    {
      value: 'fill_blank' as const,
      label: 'Preencher Espaços',
      description: 'Completar frases',
    },
    {
      value: 'short_answer' as const,
      label: 'Resposta Curta',
      description: 'Texto livre',
    },
  ];

  const questionCountOptions = [
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 15, label: '15' },
    { value: 20, label: '20' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-foreground" />
            <DialogTitle>Gerar Quiz</DialogTitle>
          </div>
          <DialogDescription>
            Personaliza o teu quiz com as opções abaixo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Difficulty */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Dificuldade</Label>
            <RadioGroup value={difficulty} onValueChange={(v) => setDifficulty(v as any)}>
              <div className="grid grid-cols-3 gap-3">
                {difficultyOptions.map((option) => (
                  <Card
                    key={option.value}
                    className={cn(
                      'cursor-pointer transition-all border-2',
                      difficulty === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                    onClick={() => setDifficulty(option.value)}
                  >
                    <CardContent className="p-4 text-center">
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        className="sr-only"
                      />
                      <Label
                        htmlFor={option.value}
                        className="font-semibold cursor-pointer block mb-1"
                      >
                        {option.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {option.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Question count */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Número de Perguntas</Label>
              <span className="text-2xl font-bold text-primary">{questionCount}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {questionCountOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={questionCount === option.value ? 'default' : 'outline'}
                  onClick={() => setQuestionCount(option.value)}
                  className="h-12 text-lg font-semibold"
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Slider
              value={[questionCount]}
              onValueChange={([v]) => setQuestionCount(v)}
              min={5}
              max={20}
              step={1}
              className="pt-2"
            />
          </div>

          {/* Question types */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Tipos de Perguntas</Label>
            <div className="grid grid-cols-2 gap-3">
              {questionTypeOptions.map((option) => (
                <Card
                  key={option.value}
                  className={cn(
                    'cursor-pointer transition-all border-2',
                    questionTypes.includes(option.value)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                  onClick={() => toggleQuestionType(option.value)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={questionTypes.includes(option.value)}
                        onCheckedChange={() => toggleQuestionType(option.value)}
                        className="mt-1"
                      />
                      <div>
                        <Label className="font-semibold cursor-pointer">
                          {option.label}
                        </Label>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {option.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Correction mode */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Modo de Correção</Label>
            <div className="grid grid-cols-2 gap-3">
              <Card
                className={cn(
                  'cursor-pointer transition-all border-2',
                  correctionMode === 'real_time'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
                onClick={() => setCorrectionMode('real_time')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Zap className="h-5 w-5 text-foreground" />
                    <div>
                      <Label className="font-semibold cursor-pointer">Tempo Real</Label>
                      <p className="text-xs text-muted-foreground">
                        Feedback imediato após cada resposta
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                className={cn(
                  'cursor-pointer transition-all border-2',
                  correctionMode === 'end'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
                onClick={() => setCorrectionMode('end')}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-foreground" />
                    <div>
                      <Label className="font-semibold cursor-pointer">No Final</Label>
                      <p className="text-xs text-muted-foreground">
                        Resultados mostrados no fim do quiz
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Preview info */}
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Brain className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-semibold text-foreground mb-1">Resumo do Quiz</p>
                  <ul className="space-y-1">
                    <li>• Dificuldade: <strong>{difficultyOptions.find(o => o.value === difficulty)?.label}</strong></li>
                    <li>• {questionCount} perguntas</li>
                    <li>• Tipos: {questionTypes.length === questionTypeOptions.length ? 'Todos' : questionTypes.length}</li>
                    <li>• Correção: {correctionMode === 'real_time' ? 'Tempo real' : 'No final'}</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending || questionTypes.length === 0}
              className="gap-2"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A gerar quiz...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4" />
                  Gerar Quiz
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
