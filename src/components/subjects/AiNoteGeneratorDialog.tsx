import { useState, useMemo } from 'react';
import { Sparkles, FileText, AlertTriangle, Loader2, CheckSquare, Square, ExternalLink } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { noteGeneratorService, type NoteGenerationMode } from '@/services/ai/note-generator.service';
import { notesService } from '@/services/notes.service';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface SimpleResourceFile {
  id: string;
  name: string;
  url: string;
}

interface AiNoteGeneratorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  resources: SimpleResourceFile[];
  onNoteCreated: (noteId: string) => void;
}

const MODES: { value: NoteGenerationMode; label: string; description: string }[] = [
  {
    value: 'completo',
    label: 'Completo',
    description: 'Extrai e transcreve tudo, reorganiza e adiciona explicações onde necessário.',
  },
  {
    value: 'detalhado',
    label: 'Detalhado',
    description: 'Todo o conteúdo essencial com explicações e exemplos aprofundados.',
  },
  {
    value: 'resumido',
    label: 'Resumido',
    description: 'Síntese dos pontos mais importantes para revisão rápida.',
  },
];

function formatApiError(err: unknown, provider: 'gemini' | 'openai'): string {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  // Rate limit / quota exceeded — check FIRST (Gemini 429 also mentions "billing" in its message)
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || lower.includes('rate_limit')) {
    if (provider === 'gemini') {
      return 'Limite da API Gemini excedido (429). O plano gratuito tem 15 pedidos/min e 1500/dia. Aguarda uns minutos e tenta novamente, ou ativa a faturação em aistudio.google.com.';
    }
    return 'Limite da API excedido (429). Aguarda alguns minutos e tenta novamente.';
  }
  // OpenAI billing / no credits
  if (lower.includes('insufficient_quota') || lower.includes('check your plan')) {
    return 'Créditos da API OpenAI esgotados. Adiciona um método de pagamento em platform.openai.com/settings/billing.';
  }
  // Generic billing mention (fallback)
  if (lower.includes('billing')) {
    return provider === 'gemini'
      ? 'Quota Gemini esgotada. Ativa a faturação em aistudio.google.com ou aguarda o reset diário.'
      : 'Créditos da API esgotados. Verifica o teu plano.';
  }
  // Invalid key
  if (raw.includes('API_KEY_INVALID') || raw.includes('401') || raw.includes('403') || lower.includes('invalid_api_key') || lower.includes('incorrect api key')) {
    return 'Chave API inválida ou sem permissões. Verifica a chave nas Definições.';
  }
  // Network
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return 'Erro de rede. Verifica a tua ligação à internet.';
  }
  // Show the raw error so the user can diagnose unexpected failures
  const short = raw.length > 200 ? raw.slice(0, 200) + '…' : raw;
  return `Erro ao gerar nota: ${short}`;
}

export function AiNoteGeneratorDialog({
  open,
  onOpenChange,
  subjectId,
  resources,
  onNoteCreated,
}: AiNoteGeneratorDialogProps) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<NoteGenerationMode>('completo');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiKey = localStorage.getItem('ai_api_key') || '';
  const provider = (localStorage.getItem('ai_provider') || 'gemini') as 'gemini' | 'openai';
  const hasApiKey = apiKey.length > 0;

  const pdfResources = useMemo(
    () => resources.filter(r => r.name.toLowerCase().endsWith('.pdf') || r.url.includes('.pdf')),
    [resources],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(pdfResources.map(r => r.id)));
  const clearAll = () => setSelectedIds(new Set());

  const canGenerate = hasApiKey && title.trim().length > 0 && selectedIds.size > 0 && !loading;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError(null);

    try {
      const selectedUrls = pdfResources
        .filter(r => selectedIds.has(r.id))
        .map(r => r.url);

      const html = await noteGeneratorService.generateFromPdfs(
        selectedUrls,
        title.trim(),
        mode,
        apiKey,
        provider,
      );

      const note = await notesService.createHtmlNote(subjectId, title.trim(), html);

      await queryClient.invalidateQueries({ queryKey: ['notes', 'subject', subjectId] });

      toast.success('Nota gerada com sucesso');
      onOpenChange(false);
      onNoteCreated(note.id);

      // Reset state for next use
      setTitle('');
      setSelectedIds(new Set());
      setMode('completo');
    } catch (err) {
      setError(formatApiError(err, provider));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Gerar nota com IA
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {/* No API key warning */}
          {!hasApiKey && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Precisas de configurar uma chave API Gemini nas{' '}
                <a href="/definicoes" className="underline font-medium">
                  Definições <ExternalLink className="inline h-3 w-3" />
                </a>
              </span>
            </div>
          )}

          {/* Active provider indicator */}
          {hasApiKey && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary border border-border">
                <span className={`w-1.5 h-1.5 rounded-full ${provider === 'gemini' ? 'bg-blue-500' : 'bg-green-600'}`} />
                {provider === 'gemini' ? 'Gemini Flash' : 'GPT-4o'}
              </span>
              <a href="/definicoes" className="hover:text-foreground transition-colors">
                Mudar nas Definições <ExternalLink className="inline h-3 w-3" />
              </a>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <Label>Título da nota</Label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="ex: Apontamentos de Álgebra Linear"
              disabled={loading}
            />
          </div>

          {/* Mode selector */}
          <div className="space-y-1.5">
            <Label>Modo de geração</Label>
            <div className="grid grid-cols-3 gap-2">
              {MODES.map(m => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMode(m.value)}
                  disabled={loading}
                  className={cn(
                    'flex flex-col items-start gap-0.5 p-2.5 rounded-lg border text-left transition-all duration-150',
                    mode === m.value
                      ? 'border-primary bg-primary/5 text-foreground'
                      : 'border-border bg-secondary/30 text-muted-foreground hover:border-primary/50',
                  )}
                >
                  <span className="text-xs font-semibold">{m.label}</span>
                  <span className="text-[10px] leading-snug">{m.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Resource list */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Recursos ({selectedIds.size}/{pdfResources.length} selecionados)</Label>
              <div className="flex gap-2 text-xs text-muted-foreground">
                <button type="button" onClick={selectAll} className="hover:text-foreground transition-colors">
                  Todos
                </button>
                <span>·</span>
                <button type="button" onClick={clearAll} className="hover:text-foreground transition-colors">
                  Limpar
                </button>
              </div>
            </div>

            {pdfResources.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-sm text-muted-foreground border border-dashed border-border rounded-lg">
                <FileText className="h-8 w-8 mb-2 opacity-40" />
                Sem PDFs disponíveis nesta cadeira.
                <span className="text-xs mt-0.5">Carrega recursos no separador Recursos.</span>
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1 border border-border rounded-lg p-1">
                {pdfResources.map(resource => {
                  const selected = selectedIds.has(resource.id);
                  return (
                    <button
                      key={resource.id}
                      type="button"
                      onClick={() => toggleSelect(resource.id)}
                      disabled={loading}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-sm transition-colors duration-100',
                        selected
                          ? 'bg-primary/10 text-foreground'
                          : 'hover:bg-secondary/60 text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {selected
                        ? <CheckSquare className="h-4 w-4 shrink-0 text-primary" />
                        : <Square className="h-4 w-4 shrink-0" />
                      }
                      <FileText className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      <span className="truncate">{resource.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={handleGenerate} disabled={!canGenerate}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  A gerar nota...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Gerar nota
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
