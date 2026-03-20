import { useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';

export interface HtmlNoteViewerHandle {
  scrollToHeading: (id: string) => void;
}

interface HtmlNoteViewerProps {
  html: string;
  noteId?: string;
  onUpdateHtml?: (noteId: string, newHtml: string) => void;
  onHeadingsChange?: (headings: { id: string; text: string; level: number }[]) => void;
  onActiveHeadingChange?: (id: string | null) => void;
}

function injectOverrides(html: string): string {
  // Capture current theme at injection time so the note starts with the right theme — no flash
  const isDark = document.documentElement.classList.contains('dark');

  const themeInit = `<script>
    (function(){
      var d = ${isDark};
      document.documentElement.classList.toggle('dark', d);
      document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
      document.addEventListener('DOMContentLoaded', function() {
        if (document.body) {
          document.body.classList.toggle('dark', d);
          document.body.setAttribute('data-theme', d ? 'dark' : 'light');
        }
      });
    })();
  </script>`;

  const script = `<script>
    (function() {
      var _tocItems = [];

      function extractToc() {
        // Try to find a navigation sidebar — many possible class/id naming patterns
        var navEl = document.querySelector('.sidebar') ||
                    document.querySelector('#sidebar') ||
                    document.querySelector('[class*="sidebar"]') ||
                    document.querySelector('[id*="sidebar"]') ||
                    document.querySelector('nav') ||
                    document.querySelector('[class*="toc"]') ||
                    document.querySelector('[id*="toc"]') ||
                    document.querySelector('[class*="nav"]') ||
                    document.querySelector('[id*="nav"]');

        if (navEl) {
          var links = navEl.querySelectorAll('a[href]');
          var items = [];
          for (var i = 0; i < links.length; i++) {
            var a = links[i];
            var href = a.getAttribute('href') || '';
            var text = (a.textContent || '').trim();
            if (!text) continue;
            var id = href.startsWith('#') ? href.slice(1) : ('nav-' + i);

            // Prefer level from the actual target heading in the document
            var level = 0;
            if (href.startsWith('#') && id) {
              var target = document.getElementById(id);
              // The target might be the heading itself or an anchor inside it
              if (target) {
                var el = target;
                // Walk up to find a heading tag
                for (var k = 0; k < 4 && el; k++) {
                  var tn = el.tagName;
                  if (tn === 'H1') { level = 1; break; }
                  if (tn === 'H2') { level = 2; break; }
                  if (tn === 'H3') { level = 3; break; }
                  if (tn === 'H4') { level = 4; break; }
                  el = el.parentElement;
                }
              }
            }

            // Fallback to nav nesting depth
            if (!level) {
              var depth = 0;
              var par = a.parentElement;
              while (par && par !== navEl) {
                if (par.tagName === 'UL' || par.tagName === 'OL') depth++;
                par = par.parentElement;
              }
              level = Math.min(depth + 1, 4);
            }

            items.push({ id: id, text: text, level: Math.min(level, 4) });
          }
          if (items.length > 0) {
            _tocItems = items;
            window.parent.postMessage({ type: 'toc-items', items: items }, '*');
            return;
          }
        }

        // Fallback: extract headings from the document
        var headingEls = document.querySelectorAll('h1, h2, h3, h4');
        var hItems = [];
        for (var j = 0; j < headingEls.length; j++) {
          var el = headingEls[j];
          var txt = (el.textContent || '').trim();
          if (txt) {
            if (!el.id) el.id = 'h-' + j;
            hItems.push({ id: el.id, text: txt, level: parseInt(el.tagName[1]) });
          }
        }
        if (hItems.length > 0) {
          _tocItems = hItems;
          window.parent.postMessage({ type: 'toc-items', items: hItems }, '*');
        }
      }

      function setupScrollTracking() {
        var headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        if (!headings.length) return;
        var observer = new IntersectionObserver(function(entries) {
          for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              var id = entries[i].target.id;
              if (id) window.parent.postMessage({ type: 'active-heading', id: id }, '*');
              break;
            }
          }
        }, { rootMargin: '-10% 0px -70% 0px', threshold: 0 });
        headings.forEach(function(el) { if (el.id) observer.observe(el); });
      }

      // Listen for messages from parent
      window.addEventListener('message', function(e) {
        if (!e.data) return;
        if (e.data.type === 'set-theme') {
          var d = e.data.dark;
          document.documentElement.classList.toggle('dark', d);
          document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
          if (document.body) {
            document.body.classList.toggle('dark', d);
            document.body.setAttribute('data-theme', d ? 'dark' : 'light');
          }
        }
        // Parent requests TOC after iframe fully loads
        if (e.data.type === 'request-toc') {
          if (_tocItems.length > 0) {
            window.parent.postMessage({ type: 'toc-items', items: _tocItems }, '*');
          } else {
            // Try again now that DOM is fully loaded
            extractToc();
          }
        }
      });

      function fix() {
        // Hide sidebar nav — TOC is shown by the parent app
        var navEl = document.querySelector('.sidebar') ||
                    document.querySelector('#sidebar') ||
                    document.querySelector('[class*="sidebar"]') ||
                    document.querySelector('[id*="sidebar"]') ||
                    document.querySelector('nav') ||
                    document.querySelector('[class*="toc"]') ||
                    document.querySelector('[id*="toc"]');
        if (navEl) {
          navEl.style.setProperty('display', 'none', 'important');
        }

        var main = document.querySelector('.main') ||
                   document.querySelector('[class*="main-content"]') ||
                   document.querySelector('main');
        if (main) {
          main.style.setProperty('margin-left', 'auto', 'important');
          main.style.setProperty('margin-right', 'auto', 'important');
          main.style.setProperty('max-width', isMobile ? '100%' : '1100px', 'important');
          main.style.setProperty('width', '100%', 'important');
          main.style.setProperty('box-sizing', 'border-box', 'important');
          main.style.setProperty('padding-left', isMobile ? '12px' : '0', 'important');
          main.style.setProperty('padding-right', isMobile ? '12px' : '0', 'important');
          main.style.setProperty('font-size', '18px', 'important');
          main.style.setProperty('line-height', '1.7', 'important');
        }
      }

      function fixBlockquotes() {
        var isDark = document.documentElement.classList.contains('dark');
        var barColor = isDark ? '#4b5563' : '#d1d5db';
        document.querySelectorAll('blockquote').forEach(function(bq) {
          // Force exactly ONE bar on the blockquote itself
          bq.style.setProperty('border', 'none', 'important');
          bq.style.setProperty('border-left', '3px solid ' + barColor, 'important');
          // Kill border-left on ALL children inside
          bq.querySelectorAll('*').forEach(function(child) {
            child.style.setProperty('border-left', 'none', 'important');
          });
          // Kill border-left on ALL ancestors up to body
          var el = bq.parentElement;
          while (el && el !== document.body) {
            el.style.setProperty('border-left', 'none', 'important');
            el = el.parentElement;
          }
        });
      }

      function fixHrs() {
        // Target hr elements
        document.querySelectorAll('hr').forEach(function(el) {
          el.style.setProperty('border', 'none', 'important');
          el.style.setProperty('height', '1px', 'important');
          el.style.setProperty('background-color', 'rgba(0,0,0,0.1)', 'important');
          el.style.setProperty('background-image', 'none', 'important');
          el.style.setProperty('opacity', '1', 'important');
        });
        // Target any element that visually acts as a divider (thin + full-width + visible border)
        document.querySelectorAll('*').forEach(function(el) {
          var h = el.offsetHeight;
          var w = el.offsetWidth;
          var parentW = el.parentElement ? el.parentElement.offsetWidth : 0;
          if (h <= 2 && w > parentW * 0.5) {
            el.style.setProperty('background-color', 'rgba(0,0,0,0.1)', 'important');
            el.style.setProperty('border-color', 'rgba(0,0,0,0.1)', 'important');
          }
          // Also lighten any element whose border makes it look like a thick line
          var cs = window.getComputedStyle(el);
          var bt = cs.borderTopWidth;
          if (h <= 4 && parseInt(bt) >= 1 && w > parentW * 0.5) {
            el.style.setProperty('border-top-color', 'rgba(0,0,0,0.1)', 'important');
            el.style.setProperty('border-bottom-color', 'rgba(0,0,0,0.1)', 'important');
          }
        });
      }

      function fixBlackBgs() {
        var skipTags = { SCRIPT: 1, STYLE: 1, META: 1, LINK: 1, HTML: 1, HEAD: 1 };
        document.querySelectorAll('div, span, td, th, li, section, article, figure, pre, code, p').forEach(function(el) {
          if (skipTags[el.tagName]) return;
          var computed = window.getComputedStyle(el).backgroundColor;
          if (computed === 'rgb(0, 0, 0)') {
            el.style.setProperty('background-color', '#4f6f8f', 'important');
          }
        });
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() { fix(); extractToc(); setupScrollTracking(); fixBlockquotes(); fixBlackBgs(); fixHrs(); });
      } else {
        fix();
        extractToc();
        setupScrollTracking();
        fixBlockquotes();
        fixBlackBgs();
        fixHrs();
      }
      setTimeout(fixBlockquotes, 200);
      setTimeout(fixBlockquotes, 800);
      setTimeout(fixBlockquotes, 2000);
      setTimeout(fixBlackBgs, 200);
      setTimeout(fixBlackBgs, 800);
      setTimeout(fixHrs, 200);
      setTimeout(fixHrs, 800);
    })();
  </script>`;

  const quizStyle = `<style>
    /* ── Global font ────────────────────────────────── */
    body, button, input, select, textarea {
      font-family: 'DM Sans', system-ui, sans-serif !important;
    }

    /* ── Quiz container centering ───────────────────── */
    [class*="quiz"], [class*="Quiz"],
    [id*="quiz"], [id*="Quiz"] {
      margin-left: auto !important;
      margin-right: auto !important;
      max-width: 820px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }

    /* ── Selects ────────────────────────────────────── */
    select {
      appearance: none !important;
      -webkit-appearance: none !important;
      background-color: #ffffff !important;
      border: 1px solid #e5e7eb !important;
      border-radius: 8px !important;
      padding: 9px 36px 9px 12px !important;
      font-size: 14px !important;
      font-weight: 400 !important;
      color: #374151 !important;
      cursor: pointer !important;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E") !important;
      background-repeat: no-repeat !important;
      background-position: right 10px center !important;
      transition: border-color 0.15s !important;
    }
    select:hover { border-color: #d1d5db !important; }
    select:focus { border-color: #9ca3af !important; outline: none !important; }

    /* ── Filter / topic chips — neutral ────────────── */
    button[class*="filter"], button[class*="tag"],
    button[class*="chip"], button[class*="topic"],
    button[class*="selected"], button[class*="theme-btn"] {
      background: #f3f4f6 !important;
      color: #374151 !important;
      border: 1px solid #e5e7eb !important;
      border-radius: 999px !important;
      padding: 5px 14px !important;
      font-size: 13px !important;
      font-weight: 500 !important;
      cursor: pointer !important;
      transition: background 0.15s, border-color 0.15s !important;
    }
    button[class*="filter"]:hover, button[class*="chip"]:hover,
    button[class*="topic"]:hover, button[class*="selected"]:hover {
      background: #e5e7eb !important;
      border-color: #d1d5db !important;
    }

    /* ── Primary CTA button (Iniciar Quiz) ──────────── */
    [class*="quiz"] button:not([class*="filter"]):not([class*="tag"]):not([class*="chip"]):not([class*="topic"]):not([class*="active"]):not([class*="selected"]) {
      background: #f3f4f6 !important;
      color: #374151 !important;
      border: 1px solid #e5e7eb !important;
      border-radius: 10px !important;
      padding: 12px 24px !important;
      font-size: 14.5px !important;
      font-weight: 500 !important;
      cursor: pointer !important;
      transition: background 0.15s, border-color 0.15s !important;
    }
    [class*="quiz"] button:not([class*="filter"]):not([class*="tag"]):not([class*="chip"]):not([class*="topic"]):not([class*="active"]):not([class*="selected"]):hover {
      background: #e5e7eb !important;
      border-color: #d1d5db !important;
    }

    /* ── Stats row ──────────────────────────────────── */
    [class*="stat"] strong, [class*="stat"] b,
    [class*="stat"] [class*="value"] {
      font-size: 20px !important;
      font-weight: 600 !important;
      color: #111827 !important;
    }
    [class*="stat"] small, [class*="stat"] [class*="label"] {
      font-size: 11px !important;
      font-weight: 500 !important;
      text-transform: uppercase !important;
      letter-spacing: 0.06em !important;
      color: #9ca3af !important;
    }

    /* ── Answer options ─────────────────────────────── */
    [class*="option"]:hover, [class*="choice"]:hover {
      border-color: #d1d5db !important;
      background: #f9fafb !important;
    }

    /* ── Correct / incorrect ────────────────────────── */
    [class*="correct"] { border-color: #86efac !important; background: #f0fdf4 !important; color: #15803d !important; }
    [class*="incorrect"], [class*="wrong"] { border-color: #fca5a5 !important; background: #fff1f2 !important; color: #b91c1c !important; }

    /* ── Body background ──────────────────────────────── */
    html, body { background-color: #ffffff !important; }


    /* ── Blockquotes — uma só barra vertical ───────────── */
    blockquote {
      border: none !important;
      border-left: 3px solid #d1d5db !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent !important;
      margin: 0.75em 0 !important;
      padding: 0.1em 0 0.1em 1em !important;
      color: inherit !important;
    }
    blockquote::before, blockquote::after {
      display: none !important;
      content: none !important;
    }
    /* Kill border-left from ALL wrappers/ancestors of blockquote */
    blockquote > *, blockquote > * > * {
      border-left: none !important;
    }
    *:not(blockquote):has(> blockquote),
    *:not(blockquote):has(> * > blockquote),
    *:not(blockquote):has(> * > * > blockquote) {
      border-left: none !important;
    }

    /* ── Horizontal rules ────────────────────────────── */
    hr {
      border: none !important;
      height: 1px !important;
      background: rgba(0, 0, 0, 0.08) !important;
      margin: 1.5em 0 !important;
      opacity: 1 !important;
    }

    /* ── Code blocks — light mode (VS Code Light+) ─────── */
    pre {
      background-color: #f3f4f6 !important;
      color: #1e1e1e !important;
      border-radius: 8px !important;
      border: 1px solid #e5e7eb !important;
      padding: 1em !important;
      overflow-x: auto !important;
    }
    /* Only target code elements that are direct/descendant of pre, or known highlighter classes anchored to pre */
    pre code, pre > code { background-color: transparent !important; border: none !important; color: inherit !important; }
    code.hljs, code[class*="language-"], .hljs { background-color: #f3f4f6 !important; color: #1e1e1e !important; border-radius: 6px !important; }
    pre code span, pre span { background-color: transparent !important; border: none !important; color: inherit !important; }
    /* Syntax token colors — light */
    .token.keyword, .hljs-keyword { color: #0000ff !important; }
    .token.string, .hljs-string { color: #a31515 !important; }
    .token.comment, .hljs-comment { color: #6a9955 !important; font-style: italic !important; }
    .token.number, .hljs-number { color: #098658 !important; }
    .token.function, .hljs-function { color: #795e26 !important; }
    .token.class-name, .hljs-class { color: #267f99 !important; }
    .token.builtin, .hljs-built_in { color: #0070c1 !important; }

    /* ── Dark mode ──────────────────────────────────── */
    html.dark body { background: #1e1e1e !important; }
    html.dark blockquote { border-left-color: #4b5563 !important; }
    html.dark *:not(blockquote):has(> blockquote),
    html.dark *:not(blockquote):has(> * > blockquote),
    html.dark *:not(blockquote):has(> * > * > blockquote) {
      border-left: none !important;
    }
    html.dark hr { border-top-color: #374151 !important; opacity: 0.4 !important; }
    html.dark select {
      background-color: #1e1e2a !important;
      border-color: #3a3a4e !important;
      color: #d1d5db !important;
    }
    html.dark [class*="stat"] strong, html.dark [class*="stat"] b { color: #f3f4f6 !important; }
    html.dark [class*="quiz"] button:not([class*="filter"]):not([class*="tag"]):not([class*="active"]) {
      background: #f3f4f6 !important;
      color: #111827 !important;
    }
    /* Code blocks — dark mode */
    html.dark pre {
      background-color: #1e1e1e !important;
      color: #d4d4d4 !important;
      border-color: #3c3c3c !important;
    }
    html.dark code.hljs, html.dark code[class*="language-"], html.dark .hljs {
      background-color: #1e1e1e !important;
      color: #d4d4d4 !important;
    }
    html.dark pre code, html.dark pre span { background-color: transparent !important; border: none !important; color: inherit !important; }
    /* Syntax token colors — dark */
    html.dark .token.keyword, html.dark .hljs-keyword { color: #569cd6 !important; }
    html.dark .token.string, html.dark .hljs-string { color: #ce9178 !important; }
    html.dark .token.comment, html.dark .hljs-comment { color: #6a9955 !important; font-style: italic !important; }
    html.dark .token.number, html.dark .hljs-number { color: #b5cea8 !important; }
    html.dark .token.function, html.dark .hljs-function { color: #dcdcaa !important; }
    html.dark .token.class-name, html.dark .hljs-class { color: #4ec9b0 !important; }
    html.dark .token.builtin, html.dark .hljs-built_in { color: #4fc1ff !important; }
  </style>`;

  // 1. Inject themeInit early in <head> (prevents flash before styles load)
  let result = html;
  if (result.includes('<head>')) {
    result = result.replace('<head>', `<head>${themeInit}`);
  } else if (result.includes('<head ')) {
    result = result.replace(/<head(\s[^>]*)?>/, (m) => `${m}${themeInit}`);
  } else if (result.includes('<html')) {
    result = result.replace(/<html([^>]*)>/, (_m, attrs) => `<html${attrs}>${themeInit}`);
  } else {
    result = themeInit + result;
  }

  // 2. Inject styles + script at END of </body> so they come after ALL note stylesheets
  if (result.includes('</body>')) {
    result = result.replace('</body>', `${quizStyle}${script}</body>`);
  } else {
    result = result + quizStyle + script;
  }

  return result;
}

export const HtmlNoteViewer = forwardRef<HtmlNoteViewerHandle, HtmlNoteViewerProps>(
  function HtmlNoteViewer({ html, onHeadingsChange, onActiveHeadingChange }, ref) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const processed = useMemo(() => injectOverrides(html), [html]);

    const sendTheme = useCallback(() => {
      const isDark = document.documentElement.classList.contains('dark');
      const iframeDoc = iframeRef.current?.contentDocument;
      if (iframeDoc) {
        iframeDoc.documentElement.classList.toggle('dark', isDark);
        iframeDoc.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (iframeDoc.body) {
          iframeDoc.body.classList.toggle('dark', isDark);
          iframeDoc.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
        }
      }
      iframeRef.current?.contentWindow?.postMessage({ type: 'set-theme', dark: isDark }, '*');
    }, []);

    // Listen for messages from iframe (TOC items + active heading)
    useEffect(() => {
      const handler = (e: MessageEvent) => {
        if (!e.data) return;
        if (e.data.type === 'toc-items' && Array.isArray(e.data.items)) {
          onHeadingsChange?.(e.data.items);
        }
        if (e.data.type === 'active-heading') {
          onActiveHeadingChange?.(e.data.id ?? null);
        }
      };
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
    }, [onHeadingsChange, onActiveHeadingChange]);

    useImperativeHandle(ref, () => ({
      scrollToHeading: (id: string) => {
        const iframeDoc = iframeRef.current?.contentDocument;
        if (!iframeDoc) return;
        const el = iframeDoc.getElementById(id) ||
                   iframeDoc.querySelector(`[name="${id}"]`) ||
                   iframeDoc.querySelector(`[data-section="${id}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          // Try scrolling the iframe window to the anchor
          iframeRef.current?.contentWindow?.location.assign(`#${id}`);
        }
      },
    }));

    useEffect(() => {
      const observer = new MutationObserver(sendTheme);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      return () => observer.disconnect();
    }, [sendTheme]);

    const handleLoad = useCallback(() => {
      sendTheme();
      // Request TOC items from iframe now that both sides are ready
      iframeRef.current?.contentWindow?.postMessage({ type: 'request-toc' }, '*');
    }, [sendTheme]);

    return (
      <div className="w-full h-full overflow-hidden" style={{ padding: '1.5rem 1rem 0' }}>
        <div style={{
          maxWidth: '900px',
          height: '100%',
          margin: '0 auto',
          borderRadius: '12px 12px 0 0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.05), 0 12px 36px rgba(0,0,0,0.05)',
          overflow: 'hidden',
          background: '#ffffff',
        }}>
          <iframe
            ref={iframeRef}
            srcDoc={processed}
            sandbox="allow-scripts allow-same-origin"
            className="w-full h-full border-0 block"
            title="Nota HTML"
            onLoad={handleLoad}
          />
        </div>
      </div>
    );
  }
);
