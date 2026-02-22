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
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Loader2, Dumbbell, Database, FileText, Calculator, Code2, Atom, FlaskConical } from 'lucide-react';
import { useGenerateExercises } from '@/hooks/use-ai-exercises';
import type { ExerciseDifficulty, ExerciseType } from '@/types/ai.types';
import { cn } from '@/lib/utils';

interface ExerciseGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  noteContent?: string;
  onExercisesGenerated?: (exerciseIds: string[]) => void;
}

export function ExerciseGenerator({
  open,
  onOpenChange,
  subjectId,
  noteContent = '',
  onExercisesGenerated,
}: ExerciseGeneratorProps) {
  const [difficulty, setDifficulty] = useState<ExerciseDifficulty>('medium');
  const [count, setCount] = useState(5);
  const [exerciseType, setExerciseType] = useState<ExerciseType>('general');
  const [useRAG, setUseRAG] = useState(true);

  const generateMutation = useGenerateExercises();

  const handleGenerate = async () => {
    const exercises = await generateMutation.mutateAsync({
      subjectId,
      context: noteContent,
      options: {
        difficulty,
        count,
        exerciseType,
        useRAG,
      },
    });

    if (onExercisesGenerated) {
      onExercisesGenerated(exercises.map((e) => e.id));
    }
    onOpenChange(false);
  };

  const difficultyOptions = [
    {
      value: 'easy' as const,
      label: 'Fácil',
      description: 'Problemas básicos',
    },
    {
      value: 'medium' as const,
      label: 'Médio',
      description: 'Dificuldade padrão',
    },
    {
      value: 'hard' as const,
      label: 'Difícil',
      description: 'Desafios complexos',
    },
    {
      value: 'expert' as const,
      label: 'Expert',
      description: 'Problemas avançados',
    },
  ];

  const exerciseTypeOptions = [
    {
      value: 'general' as const,
      label: 'Geral',
      description: 'Exercícios variados',
      icon: FileText,
    },
    {
      value: 'math' as const,
      label: 'Matemática',
      description: 'Problemas matemáticos',
      icon: Calculator,
    },
    {
      value: 'programming' as const,
      label: 'Programação',
      description: 'Desafios de código',
      icon: Code2,
    },
    {
      value: 'physics' as const,
      label: 'Física',
      description: 'Problemas físicos',
      icon: Atom,
    },
    {
      value: 'chemistry' as const,
      label: 'Química',
      description: 'Exercícios químicos',
      icon: FlaskConical,
    },
  ];

  const countOptions = [
    { value: 3, label: '3' },
    { value: 5, label: '5' },
    { value: 10, label: '10' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5 text-foreground" />
            <DialogTitle>Gerar Exercícios</DialogTitle>
          </div>
          <DialogDescription>
            Cria exercícios personalizados baseados nos teus recursos
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Difficulty */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Dificuldade</Label>
            <div className="grid grid-cols-4 gap-3">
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
                    <RadioGroup value={difficulty} className="hidden">
                      <RadioGroupItem value={option.value} id={option.value} />
                    </RadioGroup>
                    <Label
                      htmlFor={option.value}
                      className="font-semibold text-sm cursor-pointer block mb-1"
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
          </div>

          {/* Exercise type */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Tipo de Exercício</Label>
            <RadioGroup value={exerciseType} onValueChange={(v) => setExerciseType(v as any)}>
              <div className="grid grid-cols-3 gap-3">
                {exerciseTypeOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <Card
                      key={option.value}
                      className={cn(
                        'cursor-pointer transition-all border-2',
                        exerciseType === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => setExerciseType(option.value)}
                    >
                      <CardContent className="p-4 text-center">
                        <RadioGroupItem
                          value={option.value}
                          id={`type-${option.value}`}
                          className="sr-only"
                        />
                        <div className="mb-2 flex justify-center">
                          <Icon className="h-5 w-5 text-foreground" />
                        </div>
                        <Label
                          htmlFor={`type-${option.value}`}
                          className="font-semibold text-sm cursor-pointer"
                        >
                          {option.label}
                        </Label>
                        <p className="text-xs text-muted-foreground mt-1">
                          {option.description}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          {/* Count */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Número de Exercícios</Label>
              <span className="text-2xl font-bold text-primary">{count}</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {countOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={count === option.value ? 'default' : 'outline'}
                  onClick={() => setCount(option.value)}
                  className="h-12 text-lg font-semibold"
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Slider
              value={[count]}
              onValueChange={([v]) => setCount(v)}
              min={3}
              max={10}
              step={1}
              className="pt-2"
            />
          </div>

          {/* RAG toggle */}
          <Card className={cn(
            'border-2 transition-all',
            useRAG ? 'border-primary bg-primary/5' : 'border-border'
          )}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className={cn(
                    'h-5 w-5',
                    useRAG ? 'text-primary' : 'text-muted-foreground'
                  )} />
                  <div>
                    <Label className="font-semibold cursor-pointer">
                      Usar Recursos Existentes (RAG)
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Gera exercícios baseados nos teus PDFs e notas
                    </p>
                  </div>
                </div>
                <Switch checked={useRAG} onCheckedChange={setUseRAG} />
              </div>
            </CardContent>
          </Card>

          {/* RAG info */}
          {useRAG && (
            <Card className="bg-muted/50 border-dashed">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Database className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-foreground mb-1">
                      IA Contextualizada
                    </p>
                    <p className="text-muted-foreground">
                      Os exercícios serão gerados com base nos exemplos e conteúdos dos teus
                      recursos guardados, tornando-os mais relevantes e personalizados.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Preview info */}
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Dumbbell className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-semibold text-foreground mb-1">
                    Resumo dos Exercícios
                  </p>
                  <ul className="space-y-1">
                    <li>• Dificuldade: <strong>{difficultyOptions.find(o => o.value === difficulty)?.label}</strong></li>
                    <li>• Tipo: <strong>{exerciseTypeOptions.find(o => o.value === exerciseType)?.label}</strong></li>
                    <li>• Quantidade: <strong>{count} exercício{count > 1 ? 's' : ''}</strong></li>
                    <li>• RAG: <strong>{useRAG ? 'Ativo' : 'Desativado'}</strong></li>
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
              disabled={generateMutation.isPending}
              className="gap-2"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A gerar exercícios...
                </>
              ) : (
                <>
                  <Dumbbell className="h-4 w-4" />
                  Gerar Exercícios
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
