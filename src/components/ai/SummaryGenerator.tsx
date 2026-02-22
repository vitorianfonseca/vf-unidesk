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
import { Loader2, FileText, List, Key, Copy, Check } from 'lucide-react';
import { useGenerateSummary } from '@/hooks/use-ai-summary';
import type { SummaryOptions } from '@/types/ai.types';
import { cn } from '@/lib/utils';

interface SummaryGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  noteId: string;
  noteContent: string;
}

export function SummaryGenerator({
  open,
  onOpenChange,
  noteId,
  noteContent,
}: SummaryGeneratorProps) {
  const [style, setStyle] = useState<SummaryOptions['style']>('paragraph');
  const [length, setLength] = useState<SummaryOptions['length']>('medium');
  const [generatedSummary, setGeneratedSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateMutation = useGenerateSummary();

  const handleGenerate = async () => {
    const summary = await generateMutation.mutateAsync({
      noteId,
      noteContent,
      options: { style, length },
    });
    setGeneratedSummary(summary.content);
  };

  const handleCopy = () => {
    if (generatedSummary) {
      navigator.clipboard.writeText(generatedSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = () => {
    setGeneratedSummary(null);
    onOpenChange(false);
  };

  const styleOptions = [
    {
      value: 'paragraph' as const,
      label: 'Parágrafo',
      description: 'Texto corrido e fluido',
      icon: FileText,
    },
    {
      value: 'bullets' as const,
      label: 'Bullet Points',
      description: 'Lista de pontos principais',
      icon: List,
    },
    {
      value: 'key_concepts' as const,
      label: 'Conceitos-Chave',
      description: 'Conceitos destacados',
      icon: Key,
    },
  ];

  const lengthOptions = [
    { value: 'short' as const, label: 'Curto', description: '3-5 frases' },
    { value: 'medium' as const, label: 'Médio', description: '1 parágrafo' },
    { value: 'long' as const, label: 'Longo', description: 'Detalhado' },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-foreground" />
            <DialogTitle>Gerar Resumo</DialogTitle>
          </div>
          <DialogDescription>
            Escolhe o estilo e tamanho do resumo que pretendes gerar
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Style selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Estilo do Resumo</Label>
            <RadioGroup value={style} onValueChange={(v) => setStyle(v as any)}>
              <div className="grid grid-cols-3 gap-3">
                {styleOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <Card
                      key={option.value}
                      className={cn(
                        'cursor-pointer transition-all border-2',
                        style === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => setStyle(option.value)}
                    >
                      <CardContent className="p-4 text-center">
                        <RadioGroupItem
                          value={option.value}
                          id={option.value}
                          className="sr-only"
                        />
                        <Icon
                          className={cn(
                            'h-8 w-8 mx-auto mb-2',
                            style === option.value ? 'text-primary' : 'text-muted-foreground'
                          )}
                        />
                        <Label
                          htmlFor={option.value}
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

          {/* Length selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Tamanho</Label>
            <RadioGroup value={length} onValueChange={(v) => setLength(v as any)}>
              <div className="grid grid-cols-3 gap-3">
                {lengthOptions.map((option) => (
                  <Card
                    key={option.value}
                    className={cn(
                      'cursor-pointer transition-all border-2',
                      length === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                    onClick={() => setLength(option.value)}
                  >
                    <CardContent className="p-4 text-center">
                      <RadioGroupItem
                        value={option.value}
                        id={`length-${option.value}`}
                        className="sr-only"
                      />
                      <Label
                        htmlFor={`length-${option.value}`}
                        className="font-semibold cursor-pointer"
                      >
                        {option.label}
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        {option.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Generated summary */}
          {generatedSummary && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Resumo Gerado</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-1" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-1" />
                      Copiar
                    </>
                  )}
                </Button>
              </div>
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div
                      className="whitespace-pre-wrap"
                      dangerouslySetInnerHTML={{
                        __html: generatedSummary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleClose}>
              Fechar
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              className="gap-2"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  A gerar...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  {generatedSummary ? 'Gerar Novamente' : 'Gerar Resumo'}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
