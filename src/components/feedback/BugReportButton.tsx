import { useState } from 'react';
import { Bug, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useLocation } from 'react-router-dom';

export function BugReportButton() {
  const { user } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) return null;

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

  const handleOpen = () => {
    setType('');
    setDescription('');
    setOpen(true);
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
              Reportar problema
            </DialogTitle>
          </DialogHeader>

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
        </DialogContent>
      </Dialog>
    </>
  );
}
