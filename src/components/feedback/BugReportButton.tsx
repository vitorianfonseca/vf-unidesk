import { useState, useEffect } from 'react';
import { Bug, Send, Loader2, Inbox, Plus } from 'lucide-react';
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

interface BugReport {
  id: string;
  type: string;
  description: string;
  page: string;
  status: string | null;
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
  closed: 'Fechado',
};

function StatusBadge({ status }: { status: string | null }) {
  const s = status || 'open';
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[11px] font-medium px-2 py-0.5 border',
        s === 'open' && 'border-primary/40 text-primary bg-primary/10',
        s === 'in_progress' && 'border-amber-500/40 text-amber-600 bg-amber-50 dark:bg-amber-900/20',
        s === 'closed' && 'border-muted-foreground/30 text-muted-foreground bg-muted/40',
      )}
    >
      {statusLabel[s] ?? s}
    </Badge>
  );
}

export function BugReportButton() {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'new' | 'mine'>('new');

  // New report state
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  // My tickets state
  const [tickets, setTickets] = useState<BugReport[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  if (!user) return null;

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from('bug_reports')
        .select('id, type, description, page, status, created_at')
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
    setTab('new');
    setOpen(true);
  };

  const handleTabChange = (newTab: 'new' | 'mine') => {
    setTab(newTab);
    if (newTab === 'mine') fetchTickets();
  };

  const handleSubmit = async () => {
    if (!type || !description.trim()) return;

    setLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        .from('bug_reports')
        .insert({
          user_id: user.id,
          type,
          description: description.trim(),
          page: location.pathname,
        });

      if (error) throw error;

      toast.success('Report enviado! Obrigado pelo feedback.');
      setOpen(false);
      setType('');
      setDescription('');
    } catch {
      toast.error('Erro ao enviar report. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        title="Reportar um problema"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 text-[13px] font-medium select-none"
      >
        <Bug className="h-3.5 w-3.5" />
        Reportar bug
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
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
                  rows={4}
                  className="resize-none text-[13px]"
                />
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
                  {tickets.map((ticket) => (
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
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
