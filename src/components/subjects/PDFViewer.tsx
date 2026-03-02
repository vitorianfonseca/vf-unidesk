import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

interface PDFViewerProps {
  url: string;
  name: string;
}

export function PDFViewer({ url, name }: PDFViewerProps) {
  const isMobile = useIsMobile();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pagesWrapperRef = useRef<HTMLDivElement>(null);
  const zoomInputRef = useRef<HTMLInputElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);
  const resizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState<number>(0.85);
  const [zoomInputValue, setZoomInputValue] = useState<string>('85%');
  const [showThumbnails, setShowThumbnails] = useState(true);

  // Refs for smooth pinch-zoom (avoids React re-render on every wheel event)
  const committedScaleRef = useRef(0.85);
  const liveMultiplierRef = useRef(1);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Flag: clear CSS transform in useLayoutEffect after React re-renders pages at new width
  const clearTransformAfterRenderRef = useRef(false);

  // Keep zoom input in sync with pdfScale
  useEffect(() => {
    setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
    committedScaleRef.current = pdfScale;
  }, [pdfScale]);

  // After React re-renders pages at new pageWidth, clear the CSS transform (no visual glitch)
  useLayoutEffect(() => {
    if (clearTransformAfterRenderRef.current) {
      clearTransformAfterRenderRef.current = false;
      if (pagesWrapperRef.current) {
        pagesWrapperRef.current.style.transform = '';
      }
    }
  }, [pdfScale]);

  // Reset state when PDF changes
  useEffect(() => {
    setNumPages(0);
    setPdfScale(0.85);
    committedScaleRef.current = 0.85;
    liveMultiplierRef.current = 1;
    if (pagesWrapperRef.current) pagesWrapperRef.current.style.transform = '';
  }, [url]);

  // Smooth pinch-to-zoom: CSS transform during gesture, real re-render after
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();

      // Exponential zoom for natural trackpad feel
      const factor = Math.exp(-e.deltaY * 0.003);
      const maxMult = 5 / committedScaleRef.current;
      const minMult = 0.25 / committedScaleRef.current;
      liveMultiplierRef.current = Math.max(minMult, Math.min(maxMult, liveMultiplierRef.current * factor));

      // Apply CSS transform immediately — zero React re-renders during gesture
      if (pagesWrapperRef.current) {
        pagesWrapperRef.current.style.transform = `scale(${liveMultiplierRef.current})`;
        pagesWrapperRef.current.style.transformOrigin = 'top center';
      }

      // Update zoom display live via direct DOM — no React re-render needed
      if (zoomInputRef.current) {
        zoomInputRef.current.value = `${Math.round(committedScaleRef.current * liveMultiplierRef.current * 100)}%`;
      }

      // Commit real scale after gesture ends (300ms debounce)
      if (commitTimerRef.current) clearTimeout(commitTimerRef.current);
      commitTimerRef.current = setTimeout(() => {
        const newScale = Math.min(5, Math.max(0.25, +(committedScaleRef.current * liveMultiplierRef.current).toFixed(2)));
        liveMultiplierRef.current = 1;
        committedScaleRef.current = newScale;
        // Don't clear transform here — useLayoutEffect clears it after pages re-render at new width
        clearTransformAfterRenderRef.current = true;
        setPdfScale(newScale);
        commitTimerRef.current = null;
      }, 300);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Observe scroll area size changes
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        if (w > 0) {
          if (resizeDebounceRef.current) clearTimeout(resizeDebounceRef.current);
          resizeDebounceRef.current = setTimeout(() => {
            setContainerWidth(w - 48);
            resizeDebounceRef.current = null;
          }, 50);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pageWidth = containerWidth ? containerWidth * pdfScale : undefined;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="shrink-0 h-11 flex items-center gap-2 px-4 bg-white border-b border-border/30 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <span className="text-[13px] font-medium text-foreground flex-1 truncate min-w-0">{name}</span>

        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setPdfScale(s => Math.max(0.25, +(s - 0.25).toFixed(2)))}>
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <input
            ref={zoomInputRef}
            type="text"
            className="text-[13px] text-muted-foreground min-w-[44px] text-center bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-border rounded px-1"
            value={zoomInputValue}
            onFocus={e => e.target.select()}
            onChange={e => setZoomInputValue(e.target.value)}
            onBlur={e => {
              const raw = e.target.value.replace('%', '').trim();
              const n = parseFloat(raw);
              if (!isNaN(n) && n >= 10 && n <= 500) {
                setPdfScale(+(n / 100).toFixed(2));
              } else {
                setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
              }
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              if (e.key === 'Escape') {
                setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
                (e.target as HTMLInputElement).blur();
              }
            }}
          />
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setPdfScale(s => Math.min(5, +(s + 0.25).toFixed(2)))}>
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="w-px h-4 bg-border mx-1 shrink-0" />

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir em nova aba"
          className="p-1.5 rounded-md hover:bg-foreground/[0.07] text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Content: PDF scroll area + thumbnail panel */}
      <div className="flex-1 min-h-0 flex overflow-hidden bg-[#f0f0f0] dark:bg-muted/30">
        {/* Scrollable PDF area */}
        <div ref={scrollAreaRef} className="flex-1 overflow-auto min-w-0">
          <Document
            file={url}
            onLoadSuccess={({ numPages: n }) => {
              setNumPages(n);
              if (scrollAreaRef.current) {
                setContainerWidth(scrollAreaRef.current.clientWidth - 48);
              }
            }}
            loading={<p className="text-muted-foreground text-center py-8 text-sm">A carregar PDF…</p>}
            error={
              <div className="text-center py-8">
                <p className="text-destructive text-sm">Erro ao carregar PDF</p>
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline mt-2 block">Abrir no browser</a>
              </div>
            }
          >
            <div ref={pagesWrapperRef} className="flex flex-col items-center gap-6 py-6 px-6">
              {Array.from({ length: numPages }, (_, i) => (
                <div
                  key={i}
                  className="relative modern-pdf-page overflow-hidden rounded-lg shadow-sm bg-white"
                  data-page-number={i + 1}
                >
                  <Page
                    pageNumber={i + 1}
                    width={pageWidth}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                  <span className="absolute bottom-3 right-4 text-[11px] text-muted-foreground/70 bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-md font-medium">
                    {i + 1} / {numPages}
                  </span>
                </div>
              ))}
            </div>
          </Document>
        </div>

        {/* Collapsible thumbnails panel — desktop only */}
        {!isMobile && numPages > 0 && (
          <div className={cn(
            "shrink-0 border-l border-border/40 bg-card flex flex-col overflow-hidden",
            "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            showThumbnails ? "w-40" : "w-8"
          )}>
            <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
              <button
                onClick={() => setShowThumbnails(v => !v)}
                className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/40 hover:text-foreground/70"
                title={showThumbnails ? "Esconder miniaturas" : "Mostrar miniaturas"}
              >
                {showThumbnails
                  ? <ChevronRight className="h-3.5 w-3.5" />
                  : <ChevronLeft className="h-3.5 w-3.5" />}
              </button>
              <p className={cn(
                "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
                !showThumbnails ? "opacity-0" : "opacity-100"
              )}>
                Miniaturas
              </p>
            </div>
            <div className={cn(
              "overflow-y-auto flex-1 transition-opacity duration-200",
              !showThumbnails ? "opacity-0 pointer-events-none" : "opacity-100"
            )}>
              <Document file={url} className="flex flex-col items-center gap-2 py-2 px-2">
                {Array.from({ length: numPages }, (_, i) => (
                  <button
                    key={i}
                    className="shrink-0 flex flex-col items-center p-1 rounded-lg border-2 border-transparent hover:border-primary/50 transition-all duration-200"
                    onClick={() => {
                      const pageEl = scrollAreaRef.current?.querySelector(`[data-page-number="${i + 1}"]`);
                      pageEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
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
