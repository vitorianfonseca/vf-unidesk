import { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { noteGeneratorService } from '@/services/ai/note-generator.service';
import type { AIProvider } from '@/services/ai/note-generator.service';
import { getApiKey } from '@/lib/ai-settings';

interface TocItem {
  id: string;
  label: string;
  num: string;
}

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface HtmlNoteViewerProps {
  html: string;
  noteId?: string;
  onUpdateHtml?: (noteId: string, newHtml: string) => void;
}

function extractToc(html: string): TocItem[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const items: TocItem[] = [];
    doc.querySelectorAll('a.sb-item').forEach(el => {
      const href = el.getAttribute('href') ?? '';
      const id = href.startsWith('#') ? href.slice(1) : href;
      const numEl = el.querySelector('.sb-n');
      const num = numEl?.textContent?.trim() ?? '';
      const label = (el.textContent ?? '').replace(num, '').trim();
      if (id && label) items.push({ id, label, num });
    });
    return items;
  } catch {
    return [];
  }
}

function injectHideSidebar(html: string): string {
  const override = `<style>.sidebar{display:none!important}.main{margin-left:0!important}.topbar{background:var(--surface)!important}html{zoom:1.2!important}p,li,td,th{line-height:1.65!important}</style>`;
  if (html.includes('</head>')) {
    return html.replace('</head>', `${override}</head>`);
  }
  return override + html;
}

export function HtmlNoteViewer({ html, noteId, onUpdateHtml }: HtmlNoteViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const tocRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const [tocCollapsed, setTocCollapsed] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const tocItems = useMemo(() => extractToc(html), [html]);
  const modifiedHtml = useMemo(() => injectHideSidebar(html), [html]);

  const scrollTo = (id: string) => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const el = doc.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Set up IntersectionObserver inside the iframe once it loads
  const handleIframeLoad = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    observerRef.current?.disconnect();

    const targets = doc.querySelectorAll<HTMLElement>('[id]');
    const validIds = new Set(tocItems.map(t => t.id));
    const observed = Array.from(targets).filter(el => validIds.has(el.id));

    if (observed.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: doc,
        rootMargin: '-5% 0px -60% 0px',
        threshold: 0,
      }
    );

    observed.forEach(el => observerRef.current!.observe(el));
  }, [tocItems]);

  // Auto-scroll TOC to keep active item visible
  useEffect(() => {
    if (!activeId || !tocRef.current) return;
    const btn = tocRef.current.querySelector<HTMLElement>(`[data-id="${activeId}"]`);
    if (btn) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeId]);

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isRefining]);

  // Cleanup observer on unmount
  useEffect(() => () => { observerRef.current?.disconnect(); }, []);

  const handleSendChat = useCallback(async () => {
    const text = chatInput.trim();
    if (!text || isRefining || !noteId || !onUpdateHtml) return;

    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setIsRefining(true);

    try {
      const provider = (localStorage.getItem('ai_provider') ?? 'gemini') as AIProvider;
      const apiKey = getApiKey(provider);
      const newHtml = await noteGeneratorService.refineWithChat(html, text, apiKey, provider);
      onUpdateHtml(noteId, newHtml);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Nota atualizada com sucesso!' }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ocorreu um erro. Tenta novamente.';
      setMessages(prev => [...prev, { role: 'assistant', text: msg, isError: true }]);
    } finally {
      setIsRefining(false);
    }
  }, [chatInput, html, isRefining, noteId, onUpdateHtml]);

  const canChat = !!noteId && !!onUpdateHtml;

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* iframe area + chat overlay */}
      <div className="flex-1 relative min-w-0 h-full overflow-hidden">
        <iframe
          ref={iframeRef}
          srcDoc={modifiedHtml}
          sandbox="allow-scripts allow-same-origin"
          className="w-full h-full border-0"
          title="Nota gerada por IA"
          onLoad={handleIframeLoad}
        />

        {/* Floating chat button */}
        {canChat && !chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary text-primary-foreground text-[13px] font-medium shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Refinar nota
          </button>
        )}

        {/* Chat panel — slides up from bottom */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 z-10 bg-card border-t border-border/60 flex flex-col overflow-hidden shadow-[0_-4px_24px_rgba(0,0,0,0.08)]",
          "transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          chatOpen ? "h-72" : "h-0"
        )}>
          {/* Panel header */}
          <div className="shrink-0 h-11 px-4 flex items-center justify-between border-b border-border/40">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Refinar com IA</span>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
            {messages.length === 0 && (
              <p className="text-[13px] text-muted-foreground text-center mt-3 leading-relaxed">
                Pede para corrigir algo errado, adicionar conteúdo<br />ou reformular qualquer secção.
              </p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[80%] px-3 py-2 rounded-2xl text-[13px] leading-relaxed",
                  msg.role === 'user'
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : msg.isError
                      ? "bg-destructive/10 text-destructive border border-destructive/20 rounded-bl-sm"
                      : "bg-secondary text-foreground rounded-bl-sm"
                )}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isRefining && (
              <div className="flex justify-start">
                <div className="bg-secondary px-3 py-2 rounded-2xl rounded-bl-sm flex items-center gap-2 text-[13px] text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  A refinar a nota…
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="shrink-0 px-3 py-2.5 border-t border-border/40 flex gap-2 items-end">
            <textarea
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendChat();
                }
              }}
              placeholder="Ex: corrige a fórmula da secção 2, adiciona um exemplo…"
              disabled={isRefining}
              rows={1}
              className="flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-[13px] placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/40 disabled:opacity-50 max-h-20 leading-relaxed"
            />
            <button
              onClick={handleSendChat}
              disabled={!chatInput.trim() || isRefining}
              className="shrink-0 h-9 w-9 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TOC sidebar */}
      {tocItems.length > 0 && (
        <div className={cn(
          "shrink-0 border-l border-border/40 notes-toc bg-card flex flex-col overflow-hidden",
          "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          tocCollapsed ? "w-8" : "w-52"
        )}>
          {/* Header */}
          <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
            <button
              onClick={() => setTocCollapsed(!tocCollapsed)}
              className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/40 hover:text-foreground/70"
              title={tocCollapsed ? "Mostrar índice" : "Esconder índice"}
            >
              {tocCollapsed
                ? <ChevronLeft className="h-3.5 w-3.5" />
                : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
            <p className={cn(
              "text-[12px] font-semibold uppercase tracking-widest text-muted-foreground/50 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
              tocCollapsed ? "opacity-0" : "opacity-100"
            )}>
              Índice
            </p>
            {canChat && !tocCollapsed && (
              <button
                onClick={() => setChatOpen(!chatOpen)}
                className={cn(
                  "shrink-0 h-5 w-5 flex items-center justify-center rounded transition-colors",
                  chatOpen
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground/40 hover:text-primary hover:bg-primary/8"
                )}
                title="Refinar nota com IA"
              >
                <MessageSquare className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* TOC items */}
          {!tocCollapsed && (
            <div ref={tocRef} className="flex-1 overflow-y-auto py-2 px-1.5">
              {tocItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    data-id={item.id}
                    onClick={() => scrollTo(item.id)}
                    className={cn(
                      "w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-md text-[0.9375rem] transition-colors group",
                      isActive
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    )}
                  >
                    <span className={cn(
                      "shrink-0 text-[0.75rem] font-mono w-5 text-right transition-colors",
                      isActive ? "text-primary/70" : "text-muted-foreground/40 group-hover:text-muted-foreground/70"
                    )}>
                      {item.num}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
