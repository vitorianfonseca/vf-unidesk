import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { ChevronLeft, ChevronRight, Eraser, Highlighter, Underline as UnderlineIcon, MessageSquare, Trash2, X, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

// ── Annotation types ──────────────────────────────────────────────────────────
type AnnotationTool = 'pointer' | 'highlight' | 'underline' | 'note';
type AnnColor = 'yellow' | 'green' | 'blue' | 'pink' | 'custom';
type NoteFont = 'normal' | 'handwritten';

interface AnnRect { x: number; y: number; w: number; h: number; }

interface Annotation {
  id: string;
  pageNumber: number;
  type: 'highlight' | 'underline' | 'note';
  rects: AnnRect[];
  color: AnnColor;
  solidColor: string;  // actual CSS color, so custom colors survive
  bgColor: string;
  text: string;
  font: NoteFont;
}

const PRESET_COLORS: Record<Exclude<AnnColor, 'custom'>, { bg: string; solid: string; label: string }> = {
  yellow: { bg: 'hsl(var(--primary) / 0.25)', solid: 'hsl(var(--primary))', label: 'Tema'  },
  green:  { bg: 'rgba(34, 197, 94, 0.35)',    solid: '#16a34a',             label: 'Verde'  },
  blue:   { bg: 'rgba(59, 130, 246, 0.35)',   solid: '#2563eb',             label: 'Azul'   },
  pink:   { bg: 'rgba(236, 72, 153, 0.35)',   solid: '#db2777',             label: 'Rosa'   },
};

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Use pathname as stable key (signed URLs change token)
function stableKey(url: string): string {
  try { return new URL(url).pathname; } catch { return url; }
}
function loadAnns(url: string): Annotation[] {
  try { return JSON.parse(localStorage.getItem(`pdf-ann:${stableKey(url)}`) || '[]'); } catch { return []; }
}
function saveAnns(url: string, anns: Annotation[]) {
  try { localStorage.setItem(`pdf-ann:${stableKey(url)}`, JSON.stringify(anns)); } catch { /* noop */ }
}

interface PendingSelection {
  pageNum: number;
  rects: AnnRect[];
  text: string;
  tbX: number; // toolbar fixed x
  tbY: number; // toolbar fixed y
}

interface PDFViewerProps {
  url: string;
  pdfScale: number;
  onScaleChange: (scale: number) => void;
}

export function PDFViewer({ url, pdfScale, onScaleChange }: PDFViewerProps) {
  const isMobile = useIsMobile();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pagesWrapperRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);
  const resizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [showThumbnails, setShowThumbnails] = useState(true);

  // ── Annotation state ──────────────────────────────────────────────────────
  const [activeTool, setActiveTool] = useState<AnnotationTool | null>(null);
  const [activeColor, setActiveColor] = useState<AnnColor>('yellow');
  const [customHex, setCustomHex] = useState('#f59e0b');
  const [annotations, setAnnotations] = useState<Annotation[]>(() => loadAnns(url));
  const [pendingSel, setPendingSel] = useState<PendingSelection | null>(null);
  const [pendingNote, setPendingNote] = useState<{ pageNum: number; x: number; y: number } | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteFont, setNoteFont] = useState<NoteFont>('handwritten');
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  // undo stack
  const undoStackRef = useRef<Annotation[][]>([]);

  // Load Caveat handwriting font
  useEffect(() => {
    if (document.getElementById('caveat-font-link')) return;
    const link = document.createElement('link');
    link.id = 'caveat-font-link';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600&display=swap';
    document.head.appendChild(link);
  }, []);

  // Reset when PDF changes
  useEffect(() => {
    setAnnotations(loadAnns(url));
    setPendingSel(null);
    setPendingNote(null);
    setOpenNoteId(null);
    undoStackRef.current = [];
  }, [url]);

  // Resolve active color to solid + bg CSS values
  const resolveColor = useCallback(() => {
    if (activeColor === 'custom') {
      return { solid: customHex, bg: hexToRgba(customHex, 0.36) };
    }
    const c = PRESET_COLORS[activeColor as Exclude<AnnColor, 'custom'>];
    return { solid: c.solid, bg: c.bg };
  }, [activeColor, customHex]);

  const mutateAnns = useCallback((fn: (prev: Annotation[]) => Annotation[]) => {
    setAnnotations(prev => {
      // push to undo stack (max 10)
      undoStackRef.current = [...undoStackRef.current.slice(-9), [...prev]];
      const next = fn(prev);
      saveAnns(url, next);
      return next;
    });
  }, [url]);

  const undo = useCallback(() => {
    const stack = undoStackRef.current;
    if (!stack.length) return;
    const prev = stack[stack.length - 1];
    undoStackRef.current = stack.slice(0, -1);
    setAnnotations(prev);
    saveAnns(url, prev);
  }, [url]);

  const deleteAnn = useCallback((id: string) => {
    mutateAnns(prev => prev.filter(a => a.id !== id));
    setOpenNoteId(n => n === id ? null : n);
  }, [mutateAnns]);

  // Keyboard: Ctrl/Cmd+Z for undo (when not typing in input)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key !== 'z' || e.shiftKey) return;
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (document.activeElement as HTMLElement)?.isContentEditable) return;
      e.preventDefault();
      undo();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [undo]);

  // Dismiss pending selection on outside click
  useEffect(() => {
    if (!pendingSel) return;
    const handler = (e: MouseEvent) => {
      const toolbar = document.getElementById('pdf-sel-toolbar');
      if (toolbar && toolbar.contains(e.target as Node)) return;
      window.getSelection()?.removeAllRanges();
      setPendingSel(null);
    };
    // Use setTimeout so this doesn't fire for the current mouseup
    const tid = setTimeout(() => document.addEventListener('mousedown', handler), 100);
    return () => { clearTimeout(tid); document.removeEventListener('mousedown', handler); };
  }, [pendingSel]);

  // ── Text selection → pending confirmation (always, regardless of active tool) ─
  const handleMouseUp = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    // Require at least 3 non-whitespace characters to avoid accidental whole-page selections
    if (sel.toString().trim().length < 3) { sel.removeAllRanges(); return; }
    const range = sel.getRangeAt(0);
    const clientRects = Array.from(range.getClientRects());
    if (!clientRects.length) return;

    const wrapper = pagesWrapperRef.current;
    if (!wrapper) return;
    const pageDivs = Array.from(wrapper.querySelectorAll<HTMLElement>('[data-page-number]'));

    let pageDiv: HTMLElement | null = null;
    let pageNumber = 1;
    for (const div of pageDivs) {
      const pr = div.getBoundingClientRect();
      if (clientRects[0].top + 2 >= pr.top && clientRects[0].top - 2 <= pr.bottom) {
        pageDiv = div; pageNumber = parseInt(div.dataset.pageNumber || '1'); break;
      }
    }
    if (!pageDiv) return;

    const pageRect = pageDiv.getBoundingClientRect();
    const annRects = clientRects
      .map(r => ({
        x: (r.x - pageRect.x) / pageRect.width,
        y: (r.y - pageRect.y) / pageRect.height,
        w: r.width / pageRect.width,
        h: r.height / pageRect.height,
      }))
      .filter(r => r.w > 0.001 && r.h > 0.001);
    if (!annRects.length) return;

    // Auto-apply when a highlight/underline tool is pre-selected
    if (activeTool === 'highlight' || activeTool === 'underline') {
      const { solid, bg } = resolveColor();
      mutateAnns(prev => [...prev, {
        id: crypto.randomUUID(),
        pageNumber,
        type: activeTool,
        rects: annRects,
        color: activeColor,
        solidColor: solid,
        bgColor: bg,
        text: sel.toString(),
        font: 'normal',
      }]);
      sel.removeAllRanges();
      return;
    }

    const lastR = clientRects[clientRects.length - 1];
    setPendingSel({
      pageNum: pageNumber,
      rects: annRects,
      text: sel.toString(),
      tbX: Math.min(lastR.right, window.innerWidth - 240),
      tbY: lastR.top,
    });
  }, [activeTool, activeColor, resolveColor, mutateAnns]);

  const applyPending = useCallback((type: 'highlight' | 'underline', color: AnnColor, hex?: string) => {
    if (!pendingSel) return;
    let solid: string, bg: string;
    if (color === 'custom') {
      solid = hex || customHex;
      bg = hexToRgba(solid, 0.36);
    } else {
      solid = PRESET_COLORS[color as Exclude<AnnColor, 'custom'>].solid;
      bg = PRESET_COLORS[color as Exclude<AnnColor, 'custom'>].bg;
    }
    mutateAnns(prev => [...prev, {
      id: crypto.randomUUID(),
      pageNumber: pendingSel.pageNum,
      type,
      rects: pendingSel.rects,
      color,
      solidColor: solid,
      bgColor: bg,
      text: pendingSel.text,
      font: 'normal',
    }]);
    window.getSelection()?.removeAllRanges();
    setPendingSel(null);
  }, [pendingSel, customHex, mutateAnns]);

  // ── Note commit ───────────────────────────────────────────────────────────
  const commitNote = useCallback(() => {
    if (!pendingNote || !noteText.trim()) { setPendingNote(null); return; }
    const { solid, bg } = resolveColor();
    mutateAnns(prev => [...prev, {
      id: crypto.randomUUID(),
      pageNumber: pendingNote.pageNum,
      type: 'note',
      rects: [{ x: pendingNote.x, y: pendingNote.y, w: 0, h: 0 }],
      color: activeColor,
      solidColor: solid,
      bgColor: bg,
      text: noteText.trim(),
      font: noteFont,
    }]);
    setPendingNote(null);
    setNoteText('');
  }, [pendingNote, noteText, noteFont, activeColor, resolveColor, mutateAnns]);

  // ── Zoom/scroll/pinch (unchanged) ────────────────────────────────────────
  const committedScaleRef = useRef(pdfScale);
  const liveMultiplierRef = useRef(1);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gestureOriginCapturedRef = useRef(false);
  const gestureScrollTopRef = useRef<number | null>(null);
  const gestureOldScaleRef = useRef<number | null>(null);
  const onScaleChangeRef = useRef(onScaleChange);
  onScaleChangeRef.current = onScaleChange;
  const savedScrollFractionRef = useRef<number | null>(null);
  const prevPdfScaleRef = useRef(pdfScale);
  if (prevPdfScaleRef.current !== pdfScale) {
    const el = scrollAreaRef.current;
    if (el && el.scrollHeight > 0) savedScrollFractionRef.current = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    prevPdfScaleRef.current = pdfScale;
  }
  const scrollSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressScrollSaveRef = useRef(false);

  useEffect(() => { committedScaleRef.current = pdfScale; }, [pdfScale]);


  useLayoutEffect(() => {
    if (pagesWrapperRef.current) { pagesWrapperRef.current.style.transform = ''; pagesWrapperRef.current.style.transformOrigin = ''; }
    const el = scrollAreaRef.current;
    if (el) {
      if (gestureScrollTopRef.current !== null && gestureOldScaleRef.current !== null) {
        el.scrollTop = (gestureScrollTopRef.current + el.clientHeight / 2) * (pdfScale / gestureOldScaleRef.current) - el.clientHeight / 2;
        gestureScrollTopRef.current = null; gestureOldScaleRef.current = null;
        savedScrollFractionRef.current = null; suppressScrollSaveRef.current = false;
      } else if (savedScrollFractionRef.current !== null) {
        el.scrollTop = savedScrollFractionRef.current * el.scrollHeight - el.clientHeight / 2;
        savedScrollFractionRef.current = null;
      }
      if (scrollSaveTimerRef.current) { clearTimeout(scrollSaveTimerRef.current); scrollSaveTimerRef.current = null; }
    } else {
      savedScrollFractionRef.current = null; gestureScrollTopRef.current = null; gestureOldScaleRef.current = null;
    }
  }, [pdfScale]);

  useEffect(() => {
    suppressScrollSaveRef.current = true; setNumPages(0);
    committedScaleRef.current = 0.85; liveMultiplierRef.current = 1;
    gestureOriginCapturedRef.current = false; gestureScrollTopRef.current = null; gestureOldScaleRef.current = null;
    if (pagesWrapperRef.current) { pagesWrapperRef.current.style.transform = ''; pagesWrapperRef.current.style.transformOrigin = ''; }
    savedScrollFractionRef.current = null;
  }, [url]);

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onScroll = () => {
      if (suppressScrollSaveRef.current) return;
      if (scrollSaveTimerRef.current) clearTimeout(scrollSaveTimerRef.current);
      scrollSaveTimerRef.current = setTimeout(() => { sessionStorage.setItem(`pdf-scroll:${url}`, String(el.scrollTop)); }, 200);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [url]);

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.003);
      liveMultiplierRef.current = Math.max(0.25 / committedScaleRef.current, Math.min(5 / committedScaleRef.current, liveMultiplierRef.current * factor));
      if (!gestureOriginCapturedRef.current) {
        gestureScrollTopRef.current = el.scrollTop; gestureOldScaleRef.current = committedScaleRef.current;
        suppressScrollSaveRef.current = true; gestureOriginCapturedRef.current = true;
      }
      if (pagesWrapperRef.current) { pagesWrapperRef.current.style.transform = `scale(${liveMultiplierRef.current})`; pagesWrapperRef.current.style.transformOrigin = 'top center'; }
      el.scrollTop = liveMultiplierRef.current * (gestureScrollTopRef.current! + el.clientHeight / 2) - el.clientHeight / 2;
      if (commitTimerRef.current) clearTimeout(commitTimerRef.current);
      commitTimerRef.current = setTimeout(() => {
        const newScale = Math.min(5, Math.max(0.25, +(committedScaleRef.current * liveMultiplierRef.current).toFixed(2)));
        gestureOriginCapturedRef.current = false; liveMultiplierRef.current = 1;
        if (newScale === committedScaleRef.current) {
          if (pagesWrapperRef.current) { pagesWrapperRef.current.style.transform = ''; pagesWrapperRef.current.style.transformOrigin = ''; }
          if (gestureScrollTopRef.current !== null) el.scrollTop = gestureScrollTopRef.current;
          gestureScrollTopRef.current = null; gestureOldScaleRef.current = null; suppressScrollSaveRef.current = false;
        } else { committedScaleRef.current = newScale; onScaleChangeRef.current(newScale); }
        commitTimerRef.current = null;
      }, 300);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        if (w > 0) {
          if (resizeDebounceRef.current) clearTimeout(resizeDebounceRef.current);
          resizeDebounceRef.current = setTimeout(() => { setContainerWidth(w - 48); resizeDebounceRef.current = null; }, 50);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pageWidth = containerWidth ?? undefined;

  const pageCursor = activeTool === 'note' ? 'crosshair' : 'default';

  // Resolved color values for the toolbar preview
  const { solid: previewSolid } = resolveColor();

  return (
    <div className="flex flex-col h-full overflow-hidden">


      {/* ── Selection confirmation toolbar (fixed overlay) ─────────────────── */}
      {pendingSel && (
        <div
          id="pdf-sel-toolbar"
          className="fixed z-[9999] bg-card shadow-xl rounded-2xl border border-border/40 px-2.5 py-2 flex items-center gap-2"
          style={{ left: pendingSel.tbX - 200, top: pendingSel.tbY - 56 }}
          onMouseDown={e => e.preventDefault()} // keep text selection alive
        >
          {/* Highlight action */}
          <button
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-secondary transition-colors text-foreground/70 hover:text-foreground text-xs font-medium"
            onClick={() => applyPending('highlight', activeColor)}
            title="Realçar"
          >
            <Highlighter className="h-3.5 w-3.5" style={{ color: previewSolid }} />
            Realçar
          </button>
          <button
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-secondary transition-colors text-foreground/70 hover:text-foreground text-xs font-medium"
            onClick={() => applyPending('underline', activeColor)}
            title="Sublinhar"
          >
            <UnderlineIcon className="h-3.5 w-3.5" style={{ color: previewSolid }} />
            Sublinhar
          </button>
          <div className="w-px h-4 bg-border/40" />
          {/* Color dots in toolbar */}
          {(Object.keys(PRESET_COLORS) as Exclude<AnnColor, 'custom'>[]).map(c => (
            <button
              key={c}
              className={cn("w-4 h-4 rounded-full border-2 transition-all hover:scale-110",
                activeColor === c ? "border-foreground/50 scale-110" : "border-transparent")}
              style={{ backgroundColor: PRESET_COLORS[c].solid }}
              onClick={() => setActiveColor(c)}
              onMouseDown={e => e.preventDefault()}
              title={PRESET_COLORS[c].label}
            />
          ))}
          {/* Custom color */}
          <label
            className={cn("w-4 h-4 rounded-full border-2 cursor-pointer transition-all hover:scale-110 relative overflow-hidden block shrink-0",
              activeColor === 'custom' ? "border-foreground/50 scale-110" : "border-border/50")}
            style={activeColor === 'custom' ? { backgroundColor: customHex } : { background: 'conic-gradient(red,yellow,green,cyan,blue,magenta,red)' }}
            title="Cor personalizada"
            onMouseDown={e => e.preventDefault()}
          >
            <input type="color" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" value={customHex}
              onChange={e => { setCustomHex(e.target.value); setActiveColor('custom'); }} />
          </label>
          <div className="w-px h-4 bg-border/40" />
          <button
            className="text-muted-foreground/50 hover:text-foreground transition-colors"
            onClick={() => { window.getSelection()?.removeAllRanges(); setPendingSel(null); }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 flex overflow-hidden relative modern-editor-content !p-0">

        {/* ── Floating annotation toolbar ──────────────────────────────────── */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-0.5 bg-card/95 backdrop-blur-sm border border-border/40 shadow-lg rounded-xl p-1.5">
          {/* Eraser */}
          <button
            className={cn("h-7 w-7 flex items-center justify-center rounded-lg transition-colors",
              activeTool === 'pointer' ? "bg-primary/10 text-primary" : "text-muted-foreground/50 hover:text-foreground hover:bg-secondary")}
            onClick={() => setActiveTool(prev => prev === 'pointer' ? null : 'pointer')}
            title="Apagar anotação"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
          {/* Highlight tool */}
          <button
            className={cn("h-7 w-7 flex items-center justify-center rounded-lg transition-colors",
              activeTool === 'highlight' ? "bg-primary/10 text-primary" : "text-muted-foreground/50 hover:text-foreground hover:bg-secondary")}
            onClick={() => setActiveTool(prev => prev === 'highlight' ? null : 'highlight')}
            title="Realçar texto"
          >
            <Highlighter className="h-3.5 w-3.5" style={activeTool === 'highlight' ? { color: previewSolid } : undefined} />
          </button>
          {/* Underline tool */}
          <button
            className={cn("h-7 w-7 flex items-center justify-center rounded-lg transition-colors",
              activeTool === 'underline' ? "bg-primary/10 text-primary" : "text-muted-foreground/50 hover:text-foreground hover:bg-secondary")}
            onClick={() => setActiveTool(prev => prev === 'underline' ? null : 'underline')}
            title="Sublinhar texto"
          >
            <UnderlineIcon className="h-3.5 w-3.5" style={activeTool === 'underline' ? { color: previewSolid } : undefined} />
          </button>
          {/* Note tool */}
          <button
            className={cn("h-7 w-7 flex items-center justify-center rounded-lg transition-colors",
              activeTool === 'note' ? "bg-primary/10 text-primary" : "text-muted-foreground/50 hover:text-foreground hover:bg-secondary")}
            onClick={() => setActiveTool(prev => prev === 'note' ? null : 'note')}
            title="Adicionar nota"
          >
            <MessageSquare className="h-3.5 w-3.5" />
          </button>
          <div className="w-4 h-px bg-border/40 my-0.5" />
          {/* Undo */}
          <button
            className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
            onClick={undo}
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          {/* Clear all */}
          {annotations.length > 0 && (
            <button
              className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors"
              onClick={() => mutateAnns(() => [])}
              title="Limpar todas as anotações"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          {/* Color dots — visible when annotation tool is active */}
          {(activeTool === 'note' || activeTool === 'highlight' || activeTool === 'underline') && (
            <>
              <div className="w-4 h-px bg-border/40 my-0.5" />
              {(Object.keys(PRESET_COLORS) as Exclude<AnnColor, 'custom'>[]).map(c => (
                <button
                  key={c}
                  className={cn("w-4 h-4 rounded-full border-2 transition-all hover:scale-110",
                    activeColor === c ? "border-foreground/50 scale-110" : "border-transparent")}
                  style={{ backgroundColor: PRESET_COLORS[c].solid }}
                  onClick={() => setActiveColor(c)}
                  title={PRESET_COLORS[c].label}
                />
              ))}
              {/* Custom color */}
              <label
                className={cn("w-4 h-4 rounded-full border-2 cursor-pointer transition-all hover:scale-110 relative overflow-hidden block",
                  activeColor === 'custom' ? "border-foreground/50 scale-110" : "border-border/50")}
                style={activeColor === 'custom' ? { backgroundColor: customHex } : { background: 'conic-gradient(red,yellow,green,cyan,blue,magenta,red)' }}
                title="Cor personalizada"
              >
                <input type="color" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" value={customHex}
                  onChange={e => { setCustomHex(e.target.value); setActiveColor('custom'); }} />
              </label>
            </>
          )}
        </div>

        {/* Scrollable PDF area */}
        <div
          ref={scrollAreaRef}
          className="flex-1 overflow-auto min-w-0"
          style={{ overflowAnchor: 'none' }}
          onMouseUp={handleMouseUp}
        >
          <Document
            file={url}
            onLoadSuccess={({ numPages: n }) => {
              setNumPages(n);
              if (scrollAreaRef.current) setContainerWidth(scrollAreaRef.current.clientWidth - 48);
              const saved = sessionStorage.getItem(`pdf-scroll:${url}`);
              setTimeout(() => {
                if (saved && scrollAreaRef.current) scrollAreaRef.current.scrollTop = parseFloat(saved);
                suppressScrollSaveRef.current = false;
              }, 400);
            }}
            loading={<p className="text-muted-foreground text-center py-8 text-sm">A carregar PDF…</p>}
            error={
              <div className="text-center py-8">
                <p className="text-destructive text-sm">Erro ao carregar PDF</p>
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline mt-2 block">Abrir no browser</a>
              </div>
            }
          >
            <div
              ref={pagesWrapperRef}
              style={{ zoom: pdfScale, willChange: 'transform' }}
              className="flex flex-col items-center gap-6 py-6 px-6"
            >
              {Array.from({ length: numPages }, (_, i) => {
                const pageNum = i + 1;
                const pageAnns = annotations.filter(a => a.pageNumber === pageNum);

                return (
                  <div
                    key={i}
                    className="relative modern-pdf-page overflow-visible rounded-lg bg-white"
                    data-page-number={pageNum}
                    style={{ cursor: pageCursor, boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05), 0 12px 36px rgba(0,0,0,0.05)' }}
                    onClick={e => {
                      if (activeTool === 'note' && !pendingNote) {
                        e.stopPropagation();
                        const pr = e.currentTarget.getBoundingClientRect();
                        setPendingNote({ pageNum, x: (e.clientX - pr.x) / pr.width, y: (e.clientY - pr.y) / pr.height });
                        setNoteText('');
                      } else {
                        setOpenNoteId(null);
                      }
                    }}
                    // Accept note pin drops (drag-to-reposition)
                    onDragOver={e => {
                      if (e.dataTransfer.types.includes('application/note-move')) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
                    }}
                    onDrop={e => {
                      const noteId = e.dataTransfer.getData('application/note-move');
                      if (!noteId) return;
                      e.preventDefault();
                      const pr = e.currentTarget.getBoundingClientRect();
                      const x = (e.clientX - pr.x) / pr.width;
                      const y = (e.clientY - pr.y) / pr.height;
                      mutateAnns(prev => prev.map(a =>
                        a.id === noteId ? { ...a, pageNumber: pageNum, rects: [{ x, y, w: 0, h: 0 }] } : a
                      ));
                    }}
                  >
                    <Page pageNumber={pageNum} width={pageWidth} renderTextLayer={true} renderAnnotationLayer={true} />

                    {/* ── Annotation overlays ───────────────────────────── */}
                    <div className="absolute inset-0 overflow-visible" style={{ zIndex: 5, pointerEvents: 'none' }}>
                      {pageAnns.map(ann => {
                        if (ann.type === 'highlight') {
                          return ann.rects.map((r, ri) => (
                            <div
                              key={`${ann.id}-${ri}`}
                              className="absolute group"
                              style={{
                                left: `${r.x * 100}%`,
                                top: `${r.y * 100}%`,
                                width: `${r.w * 100}%`,
                                height: `${r.h * 100}%`,
                                backgroundColor: ann.bgColor,
                                mixBlendMode: 'multiply',
                                pointerEvents: activeTool === 'pointer' ? 'auto' : 'none',
                                cursor: activeTool === 'pointer' ? 'pointer' : undefined,
                              }}
                              onClick={activeTool === 'pointer' ? e => { e.stopPropagation(); deleteAnn(ann.id); } : undefined}
                            >
                              {activeTool === 'pointer' && ri === 0 && (
                                <div className="absolute -top-5 left-0 hidden group-hover:flex">
                                  <div className="h-4 px-1.5 bg-white rounded shadow border border-border/50 text-[10px] text-muted-foreground/60 flex items-center gap-1 whitespace-nowrap">
                                    <X className="h-2.5 w-2.5" /> apagar
                                  </div>
                                </div>
                              )}
                            </div>
                          ));
                        }

                        if (ann.type === 'underline') {
                          return ann.rects.map((r, ri) => (
                            <div
                              key={`${ann.id}-${ri}`}
                              className="absolute group"
                              style={{
                                left: `${r.x * 100}%`,
                                top: `${(r.y + r.h * 0.92) * 100}%`,
                                width: `${r.w * 100}%`,
                                height: '2px',
                                backgroundColor: ann.solidColor,
                                pointerEvents: activeTool === 'pointer' ? 'auto' : 'none',
                                cursor: activeTool === 'pointer' ? 'pointer' : undefined,
                              }}
                              onClick={activeTool === 'pointer' ? e => { e.stopPropagation(); deleteAnn(ann.id); } : undefined}
                            >
                              {activeTool === 'pointer' && ri === 0 && (
                                <div className="absolute -top-5 left-0 hidden group-hover:flex">
                                  <div className="h-4 px-1.5 bg-white rounded shadow border border-border/50 text-[10px] text-muted-foreground/60 flex items-center gap-1 whitespace-nowrap">
                                    <X className="h-2.5 w-2.5" /> apagar
                                  </div>
                                </div>
                              )}
                            </div>
                          ));
                        }

                        if (ann.type === 'note') {
                          const r = ann.rects[0];
                          const isOpen = openNoteId === ann.id;
                          return (
                            <div
                              key={ann.id}
                              className="absolute"
                              style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, zIndex: 20, pointerEvents: 'auto' }}
                              onClick={e => e.stopPropagation()}
                            >
                              {/* Draggable note pin */}
                              <button
                                className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform select-none"
                                style={{ backgroundColor: ann.solidColor, fontSize: '14px', cursor: 'grab' }}
                                draggable
                                onDragStart={e => {
                                  e.dataTransfer.setData('application/note-move', ann.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                  e.stopPropagation();
                                }}
                                onClick={() => setOpenNoteId(isOpen ? null : ann.id)}
                                title="Clica para ver · Arrasta para mover"
                              >
                                ✎
                              </button>

                              {/* Note popup */}
                              {isOpen && (
                                <div
                                  className="absolute left-5 top-0 w-60 rounded-2xl shadow-xl border border-border/30 bg-white dark:bg-card p-4"
                                  style={{ zIndex: 30 }}
                                >
                                  <button
                                    className="absolute top-2.5 right-2.5 text-muted-foreground/40 hover:text-destructive transition-colors"
                                    onClick={() => deleteAnn(ann.id)}
                                    title="Apagar nota"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                  <p
                                    className="text-foreground leading-relaxed pr-5"
                                    style={{
                                      fontFamily: ann.font === 'handwritten' ? "'Caveat', cursive" : 'inherit',
                                      fontSize: ann.font === 'handwritten' ? '22px' : '15px',
                                    }}
                                  >
                                    {ann.text}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>

                    {/* ── Pending note input ────────────────────────────── */}
                    {pendingNote?.pageNum === pageNum && (
                      <div
                        className="absolute"
                        style={{ left: `${pendingNote.x * 100}%`, top: `${pendingNote.y * 100}%`, zIndex: 40, pointerEvents: 'auto' }}
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="bg-white dark:bg-card rounded-2xl shadow-xl border border-border p-3.5 w-64 -translate-x-1/2 -translate-y-1/2">
                          {/* Font toggle + color dots */}
                          <div className="flex items-center justify-between mb-2.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                className={cn("text-[11px] px-2.5 py-0.5 rounded-full border transition-colors",
                                  noteFont === 'normal' ? "border-primary/60 bg-primary/10 text-primary" : "border-border/40 text-muted-foreground/60 hover:border-border")}
                                onClick={() => setNoteFont('normal')}
                              >
                                Aa Normal
                              </button>
                              <button
                                className={cn("px-2.5 py-0.5 rounded-full border transition-colors",
                                  noteFont === 'handwritten' ? "border-primary/60 bg-primary/10 text-primary" : "border-border/40 text-muted-foreground/60 hover:border-border")}
                                style={{ fontFamily: "'Caveat', cursive", fontSize: '14px' }}
                                onClick={() => setNoteFont('handwritten')}
                              >
                                Aa Manuscrito
                              </button>
                            </div>
                            <div className="flex items-center gap-1">
                              {(Object.keys(PRESET_COLORS) as Exclude<AnnColor, 'custom'>[]).map(c => (
                                <button
                                  key={c}
                                  className={cn("w-3.5 h-3.5 rounded-full border-2 transition-all hover:scale-110",
                                    activeColor === c ? "border-foreground/50 scale-110" : "border-transparent")}
                                  style={{ backgroundColor: PRESET_COLORS[c].solid }}
                                  onClick={() => setActiveColor(c)}
                                  title={PRESET_COLORS[c].label}
                                />
                              ))}
                              {/* Custom color */}
                              <label
                                className={cn("w-3.5 h-3.5 rounded-full border-2 cursor-pointer transition-all hover:scale-110 relative overflow-hidden block shrink-0",
                                  activeColor === 'custom' ? "border-foreground/50 scale-110" : "border-border/50")}
                                style={activeColor === 'custom' ? { backgroundColor: customHex } : { background: 'conic-gradient(red,yellow,green,cyan,blue,magenta,red)' }}
                                title="Cor personalizada"
                              >
                                <input type="color" className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" value={customHex}
                                  onChange={e => { setCustomHex(e.target.value); setActiveColor('custom'); }} />
                              </label>
                            </div>
                          </div>

                          <textarea
                            autoFocus
                            className="w-full border-none outline-none resize-none bg-transparent text-foreground placeholder:text-muted-foreground/40"
                            style={{
                              fontFamily: noteFont === 'handwritten' ? "'Caveat', cursive" : 'inherit',
                              fontSize: noteFont === 'handwritten' ? '21px' : '15px',
                              minHeight: '72px',
                            }}
                            placeholder="Escreve aqui..."
                            value={noteText}
                            onChange={e => setNoteText(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) commitNote();
                              if (e.key === 'Escape') setPendingNote(null);
                            }}
                          />

                          <div className="flex items-center justify-between pt-2 border-t border-border/30">
                            <button
                              className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                              onClick={() => setPendingNote(null)}
                            >
                              Cancelar
                            </button>
                            <button
                              className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded-lg hover:bg-primary/90 transition-colors font-medium"
                              onClick={commitNote}
                            >
                              Guardar
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <span className="absolute bottom-3 right-4 text-[11px] text-muted-foreground/70 bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-md font-medium z-10">
                      {pageNum} / {numPages}
                    </span>
                  </div>
                );
              })}
            </div>
          </Document>
        </div>

        {/* Collapsible thumbnails — desktop only */}
        {!isMobile && numPages > 0 && (
          <div className={cn(
            "shrink-0 border-l border-border/40 bg-card flex flex-col overflow-hidden",
            "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            showThumbnails ? "w-44" : "w-8"
          )}>
            <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
              <button
                onClick={() => setShowThumbnails(v => !v)}
                className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/40 hover:text-foreground/70"
                title={showThumbnails ? "Esconder miniaturas" : "Mostrar miniaturas"}
              >
                {showThumbnails ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
              </button>
              <p className={cn(
                "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
                !showThumbnails ? "opacity-0" : "opacity-100"
              )}>
                Miniaturas
              </p>
            </div>
            <div className={cn("overflow-y-auto flex-1 transition-opacity duration-200", !showThumbnails ? "opacity-0 pointer-events-none" : "opacity-100")}>
              <Document file={url} className="flex flex-col items-center gap-2 py-2 px-2">
                {Array.from({ length: numPages }, (_, i) => (
                  <button
                    key={i}
                    className="shrink-0 flex flex-col items-center p-1 rounded-lg border-2 border-transparent hover:border-primary/50 transition-all duration-200"
                    onClick={() => scrollAreaRef.current?.querySelector(`[data-page-number="${i + 1}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  >
                    <Page pageNumber={i + 1} width={116} renderTextLayer={false} renderAnnotationLayer={false} />
                    <span className="text-[10px] text-muted-foreground/60 mt-1 font-medium">{i + 1}</span>
                  </button>
                ))}
              </Document>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
