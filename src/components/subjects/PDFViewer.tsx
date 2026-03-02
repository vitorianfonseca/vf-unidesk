import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

interface PDFViewerProps {
  url: string;
  pdfScale: number;
  onScaleChange: (scale: number) => void;
  zoomInputRef: React.RefObject<HTMLInputElement>;
}

export function PDFViewer({ url, pdfScale, onScaleChange, zoomInputRef }: PDFViewerProps) {
  const isMobile = useIsMobile();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pagesWrapperRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);
  const resizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [showThumbnails, setShowThumbnails] = useState(true);

  // ─── Pinch-zoom refs ──────────────────────────────────────────────────────
  // CSS `zoom` on pagesWrapperRef is the committed zoom state (affects layout → scroll works).
  // CSS `transform: scale(liveMultiplier)` is overlaid during gesture only (no layout effect).
  // Pages always render at pageWidth = containerWidth — never re-rendered on zoom change.
  // This avoids react-pdf's async canvas re-render cycle, eliminating scroll-to-top glitches.

  const committedScaleRef = useRef(pdfScale);
  const liveMultiplierRef = useRef(1);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gestureOriginCapturedRef = useRef(false);
  const gestureScrollTopRef = useRef<number | null>(null);
  const gestureOldScaleRef = useRef<number | null>(null);

  const onScaleChangeRef = useRef(onScaleChange);
  onScaleChangeRef.current = onScaleChange;

  // ─── Scroll restoration ────────────────────────────────────────────────────
  // Save scroll fraction (scrollTop/scrollHeight) DURING render — before DOM updates —
  // while scrollHeight still reflects the old CSS zoom. CSS zoom is a layout property
  // so scrollHeight is correct as soon as the DOM mutation commits (no async re-renders).

  const savedScrollFractionRef = useRef<number | null>(null);
  const prevPdfScaleRef = useRef(pdfScale);
  if (prevPdfScaleRef.current !== pdfScale) {
    const el = scrollAreaRef.current;
    if (el && el.scrollHeight > 0) {
      // Use viewport CENTER as anchor point — feels natural for pinch-zoom.
      // With transform-origin: top center, the center fraction is preserved during
      // the CSS transform gesture, so commit restores to the same visual center.
      savedScrollFractionRef.current = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    }
    prevPdfScaleRef.current = pdfScale;
  }

  const scrollSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep committedScaleRef in sync with external scale changes (buttons, input)
  useEffect(() => {
    committedScaleRef.current = pdfScale;
  }, [pdfScale]);

  // After pdfScale prop changes: clear gesture transform + restore scroll.
  useLayoutEffect(() => {
    if (pagesWrapperRef.current) {
      pagesWrapperRef.current.style.transform = '';
      pagesWrapperRef.current.style.transformOrigin = '';
    }
    const el = scrollAreaRef.current;
    if (el) {
      if (gestureScrollTopRef.current !== null && gestureOldScaleRef.current !== null) {
        // Gesture commit: restore using start-of-gesture scroll + exact scale ratio.
        // Avoids scrollHeight measurement entirely — no rounding issues.
        const S0 = gestureScrollTopRef.current;
        const oldScale = gestureOldScaleRef.current;
        el.scrollTop = (S0 + el.clientHeight / 2) * (pdfScale / oldScale) - el.clientHeight / 2;
        gestureScrollTopRef.current = null;
        gestureOldScaleRef.current = null;
        savedScrollFractionRef.current = null;
        suppressScrollSaveRef.current = false;
      } else if (savedScrollFractionRef.current !== null) {
        // Button / input zoom: fraction-based restoration
        el.scrollTop = savedScrollFractionRef.current * el.scrollHeight - el.clientHeight / 2;
        savedScrollFractionRef.current = null;
      }
      if (scrollSaveTimerRef.current) {
        clearTimeout(scrollSaveTimerRef.current);
        scrollSaveTimerRef.current = null;
      }
    } else {
      savedScrollFractionRef.current = null;
      gestureScrollTopRef.current = null;
      gestureOldScaleRef.current = null;
    }
  }, [pdfScale]);

  // ─── URL change reset ──────────────────────────────────────────────────────
  const suppressScrollSaveRef = useRef(false);

  useEffect(() => {
    suppressScrollSaveRef.current = true;
    setNumPages(0);
    committedScaleRef.current = 0.85;
    liveMultiplierRef.current = 1;
    gestureOriginCapturedRef.current = false;
    gestureScrollTopRef.current = null;
    gestureOldScaleRef.current = null;
    if (pagesWrapperRef.current) {
      pagesWrapperRef.current.style.transform = '';
      pagesWrapperRef.current.style.transformOrigin = '';
    }
    savedScrollFractionRef.current = null;
  }, [url]);

  // ─── Scroll position persistence ──────────────────────────────────────────
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onScroll = () => {
      if (suppressScrollSaveRef.current) return;
      if (scrollSaveTimerRef.current) clearTimeout(scrollSaveTimerRef.current);
      scrollSaveTimerRef.current = setTimeout(() => {
        sessionStorage.setItem(`pdf-scroll:${url}`, String(el.scrollTop));
      }, 200);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); };
  }, [url]);

  // ─── Pinch-to-zoom gesture ────────────────────────────────────────────────
  // During gesture: CSS transform overlaid on top of CSS zoom (no layout change, no React render).
  // On commit: clear transform + call onScaleChange → React re-render applies new CSS zoom.
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();

      const factor = Math.exp(-e.deltaY * 0.003);
      const maxMult = 5 / committedScaleRef.current;
      const minMult = 0.25 / committedScaleRef.current;
      liveMultiplierRef.current = Math.max(minMult, Math.min(maxMult, liveMultiplierRef.current * factor));

      // First event of gesture: save the scroll position and scale we started from.
      // We suppress session-storage saves during the gesture since we're moving scrollTop.
      if (!gestureOriginCapturedRef.current) {
        gestureScrollTopRef.current = el.scrollTop;
        gestureOldScaleRef.current = committedScaleRef.current;
        suppressScrollSaveRef.current = true;
        gestureOriginCapturedRef.current = true;
      }

      // Apply scale preview (layout-unaffected, no re-render)
      if (pagesWrapperRef.current) {
        pagesWrapperRef.current.style.transform = `scale(${liveMultiplierRef.current})`;
        pagesWrapperRef.current.style.transformOrigin = 'top center';
      }

      // Adjust scrollTop so the viewport CENTRE stays on the same document pixel.
      // With scale(M) from top: content at element-y Y appears at layout-y Y*M.
      // To keep element-y (S0+C/2) at the viewport centre: scrollTop = M*(S0+C/2) - C/2.
      const S0 = gestureScrollTopRef.current!;
      el.scrollTop = liveMultiplierRef.current * (S0 + el.clientHeight / 2) - el.clientHeight / 2;

      // Live zoom input update via direct DOM
      if (zoomInputRef.current) {
        zoomInputRef.current.value = `${Math.round(committedScaleRef.current * liveMultiplierRef.current * 100)}%`;
      }

      // Commit after gesture ends
      if (commitTimerRef.current) clearTimeout(commitTimerRef.current);
      commitTimerRef.current = setTimeout(() => {
        const newScale = Math.min(5, Math.max(0.25, +(committedScaleRef.current * liveMultiplierRef.current).toFixed(2)));
        gestureOriginCapturedRef.current = false;
        liveMultiplierRef.current = 1;

        if (newScale === committedScaleRef.current) {
          // Clamped — restore pre-gesture position and clear transform without a re-render
          if (pagesWrapperRef.current) {
            pagesWrapperRef.current.style.transform = '';
            pagesWrapperRef.current.style.transformOrigin = '';
          }
          if (gestureScrollTopRef.current !== null) el.scrollTop = gestureScrollTopRef.current;
          gestureScrollTopRef.current = null;
          gestureOldScaleRef.current = null;
          suppressScrollSaveRef.current = false;
        } else {
          committedScaleRef.current = newScale;
          // Trigger parent state update → new pdfScale prop → React re-render → CSS zoom updates
          // useLayoutEffect clears transform + restores scroll using gestureScrollTopRef
          onScaleChangeRef.current(newScale);
        }
        commitTimerRef.current = null;
      }, 300);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // ─── Container width observer ──────────────────────────────────────────────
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

  // Pages always render at container width — pdfScale is applied purely via CSS zoom.
  // This means no Page re-renders on zoom, eliminating the async canvas glitch entirely.
  const pageWidth = containerWidth ?? undefined;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 min-h-0 flex overflow-hidden bg-[#f0f0f0] dark:bg-muted/30">
        {/* Scrollable PDF area */}
        <div ref={scrollAreaRef} className="flex-1 overflow-auto min-w-0" style={{ overflowAnchor: 'none' }}>
          <Document
            file={url}
            onLoadSuccess={({ numPages: n }) => {
              setNumPages(n);
              if (scrollAreaRef.current) {
                setContainerWidth(scrollAreaRef.current.clientWidth - 48);
              }
              const saved = sessionStorage.getItem(`pdf-scroll:${url}`);
              setTimeout(() => {
                if (saved) {
                  const top = parseFloat(saved);
                  if (scrollAreaRef.current) scrollAreaRef.current.scrollTop = top;
                }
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
            {/*
              CSS zoom is the committed zoom level — affects layout so scrollHeight is correct.
              CSS transform (set imperatively during gesture) is overlaid for live preview.
              willChange: 'transform' keeps the wrapper on its own compositor layer.
            */}
            <div
              ref={pagesWrapperRef}
              style={{ zoom: pdfScale, willChange: 'transform' }}
              className="flex flex-col items-center gap-6 py-6 px-6"
            >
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
