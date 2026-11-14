import { useState, useRef, useEffect } from 'react';
import { Bug, Send, Loader2, Inbox, Plus, ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

const MAX_IMAGES = 4;

interface BugReport {
  id: string;
  type: string;
  description: string;
  page: string;
  status: string | null;
  image_url: string | null;
  image_urls: string[] | null;
  created_at: string;
}

const typeLabel: Record<string, string> = {
  bug: 'Bug / Erro',
  ui: 'Problema UI',
  suggestion: 'Sugestão',
  other: 'Outro',
};

const statusLabel: Record<string, string> = {
  open: 'Aberto',
  in_progress: 'Em análise',
  resolved: 'Resolvido',
  not_planned: 'Não planeado',
  considering: 'Em consideração',
};

function StatusBadge({ status }: { status: string | null }) {
  const s = status || 'open';
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[11px] font-medium px-2 py-0.5 border',
        s === 'open' && 'border-primary/40 text-primary bg-primary/10',
        s === 'in_progress' && 'border-amber-500 bg-amber-500 text-white font-semibold',
        s === 'resolved' && 'border-muted-foreground/30 text-muted-foreground bg-muted/40',
        s === 'not_planned' && 'border-slate-300 text-slate-500 bg-slate-50 dark:bg-slate-900/20',
        s === 'considering' && 'border-violet-400/40 text-violet-600 bg-violet-50 dark:bg-violet-900/20',
      )}
    >
      {statusLabel[s] ?? s}
    </Badge>
  );
}

export function BugReportButton() {
  const { user } = useAuth();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'new' | 'mine'>('new');

  // New report state
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // My tickets state
  const [tickets, setTickets] = useState<BugReport[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // No computador o diálogo abre a partir do menu da conta, na calha.
  const handleOpenRef = useRef<() => void>(() => {});
  useEffect(() => {
    const onRequest = () => handleOpenRef.current();
    window.addEventListener('unidesk:report-bug', onRequest);
    return () => window.removeEventListener('unidesk:report-bug', onRequest);
  }, []);

  if (!user) return null;

  const addImage = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    if (imageFiles.length >= MAX_IMAGES) {
      toast.warning(`Máximo de ${MAX_IMAGES} imagens por report.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageFiles(prev => [...prev, file]);
      setImagePreviews(prev => [...prev, e.target?.result as string]);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearImages = () => {
    setImageFiles([]);
    setImagePreviews([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const item = Array.from(e.clipboardData.items).find(i => i.type.startsWith('image/'));
    if (item) {
      const file = item.getAsFile();
      if (file) addImage(file);
    }
  };

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const { data, error } = await supabase
        .from('bug_reports')
        .select('id, type, description, page, status, image_url, image_urls, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) setTickets(data as BugReport[]);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleOpen = () => {
    setType('');
    setDescription('');
    clearImages();
    setTab('new');
    setOpen(true);
  };

  handleOpenRef.current = handleOpen;

  const handleTabChange = (newTab: 'new' | 'mine') => {
    setTab(newTab);
    if (newTab === 'mine') fetchTickets();
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${user.id}/bug-reports/${Date.now()}_${safeName}`;
      const { error } = await supabase.storage
        .from('subject-files')
        .upload(path, file, { upsert: false });
      if (error) {
        console.error('[BugReport] Image upload failed:', error.message);
        return null;
      }
      return supabase.storage.from('subject-files').getPublicUrl(path).data.publicUrl;
    } catch (err) {
      console.error('[BugReport] Image upload exception:', err);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!type || !description.trim()) return;

    setLoading(true);
    try {
      let image_urls: string[] = [];
      if (imageFiles.length > 0) {
        const results = await Promise.all(imageFiles.map(uploadImage));
        image_urls = results.filter((url): url is string => url !== null);
        if (image_urls.length < imageFiles.length) {
          toast.warning('Algumas imagens não foram possíveis de anexar.');
        }
      }

      const { error } = await supabase
        .from('bug_reports')
        .insert({
          user_id: user.id,
          type,
          description: description.trim(),
          page: location.pathname,
          // keep image_url for backward compat with first image
          image_url: image_urls[0] ?? null,
          image_urls,
        });

      if (error) throw error;

      toast.success('Report enviado! Obrigado pelo feedback.');
      setOpen(false);
      setType('');
      setDescription('');
      clearImages();
    } catch {
      toast.error('Erro ao enviar report. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  };

  // All image URLs for a ticket (new multi + old single)
  const getTicketImages = (ticket: BugReport): string[] => {
    if (ticket.image_urls && ticket.image_urls.length > 0) return ticket.image_urls;
    if (ticket.image_url) return [ticket.image_url];
    return [];
  };

  return (
    <>
      <button
        onClick={handleOpen}
        title="Reportar um problema"
        className="fixed bottom-6 left-4 z-40 flex md:hidden items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 text-[13px] font-medium select-none"
      >
        <Bug className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Reportar bug</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm" onPaste={tab === 'new' ? handlePaste : undefined}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Bug className="h-4 w-4 text-muted-foreground" />
              Feedback
            </DialogTitle>
          </DialogHeader>

          {/* Tab bar */}
          <div className="flex gap-0 rounded-lg bg-muted/50 p-1 -mt-1">
            <button
              onClick={() => handleTabChange('new')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[13px] font-medium transition-colors',
                tab === 'new'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              Novo report
            </button>
            <button
              onClick={() => handleTabChange('mine')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[13px] font-medium transition-colors',
                tab === 'mine'
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Inbox className="h-3.5 w-3.5" />
              Os meus tickets
            </button>
          </div>

          {tab === 'new' && (
            <div className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <Label className="text-[13px]">Tipo</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="text-[13px]">
                    <SelectValue placeholder="Seleciona o tipo..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bug">Bug / Erro</SelectItem>
                    <SelectItem value="ui">Problema visual (UI)</SelectItem>
                    <SelectItem value="suggestion">Sugestão</SelectItem>
                    <SelectItem value="other">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[13px]">Descrição</Label>
                <Textarea
                  placeholder="Descreve o problema com o máximo de detalhe possível..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onPaste={handlePaste}
                  rows={4}
                  className="resize-none text-[13px]"
                />
              </div>

              {/* Image attachments */}
              <div className="space-y-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    Array.from(e.target.files ?? []).forEach(addImage);
                    e.target.value = '';
                  }}
                />

                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-1.5">
                    {imagePreviews.map((preview, i) => (
                      <div key={i} className="relative group">
                        <img
                          src={preview}
                          alt={`Anexo ${i + 1}`}
                          className="w-full h-20 object-cover rounded-lg border border-border"
                        />
                        <button
                          onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-background/90 border border-border text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {imagePreviews.length < MAX_IMAGES && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-border/60 text-[12px] text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {imagePreviews.length === 0
                      ? 'Anexar imagem (ou colar com Ctrl+V)'
                      : `Adicionar mais (${imagePreviews.length}/${MAX_IMAGES})`}
                  </button>
                )}
              </div>

              <p className="text-[11px] text-muted-foreground">
                Página: <code className="bg-muted px-1 py-0.5 rounded text-[11px]">{location.pathname}</code>
              </p>

              <div className="flex gap-2 justify-end pt-1">
                <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmit}
                  disabled={!type || !description.trim() || loading}
                  className="gap-1.5"
                >
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  Enviar
                </Button>
              </div>
            </div>
          )}

          {tab === 'mine' && (
            <div className="pt-1 min-h-[180px]">
              {loadingTickets ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : tickets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
                  <Inbox className="h-8 w-8 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">Ainda não enviaste nenhum report.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                  {tickets.map((ticket) => {
                    const imgs = getTicketImages(ticket);
                    return (
                      <div
                        key={ticket.id}
                        className="rounded-lg border border-border/60 bg-card p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                            {typeLabel[ticket.type] ?? ticket.type}
                          </span>
                          <StatusBadge status={ticket.status} />
                        </div>
                        <p className="text-[13px] text-foreground line-clamp-2 leading-snug">
                          {ticket.description}
                        </p>
                        {imgs.length > 0 && (
                          <div className={cn('gap-1', imgs.length > 1 ? 'grid grid-cols-2' : 'flex')}>
                            {imgs.map((url, i) => (
                              <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block">
                                <img
                                  src={url}
                                  alt={`Anexo ${i + 1}`}
                                  className="w-full max-h-20 object-cover rounded-md border border-border/50 hover:opacity-90 transition-opacity"
                                />
                              </a>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <code className="text-[11px] text-muted-foreground/60 bg-muted px-1.5 py-0.5 rounded truncate max-w-[140px]">
                            {ticket.page || '/'}
                          </code>
                          <span className="text-[11px] text-muted-foreground/60 shrink-0">
                            {new Date(ticket.created_at).toLocaleDateString('pt-PT', {
                              day: '2-digit',
                              month: '2-digit',
                              year: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
