import { useRef, useEffect, useCallback, useMemo } from 'react';

interface HtmlNoteViewerProps {
  html: string;
  noteId?: string;
  onUpdateHtml?: (noteId: string, newHtml: string) => void;
}

function injectOverrides(html: string): string {
  const script = `<script>
    (function() {
      // Theme sync: listen for set-theme from parent
      window.addEventListener('message', function(e) {
        if (e.data && e.data.type === 'set-theme') {
          document.documentElement.classList.toggle('dark', e.data.dark);
        }
      });

      function fix() {
        var sidebar = document.querySelector('.sidebar') ||
                      document.querySelector('[class*="sidebar"]');

        var isMobile = window.innerWidth < 768;

        if (sidebar) {
          if (isMobile) {
            // On mobile: hide sidebar entirely so content fills full width
            sidebar.style.setProperty('display', 'none', 'important');
            document.body.style.removeProperty('margin-right');
          } else {
            // Hide title: first direct child with no anchor descendants
            var first = sidebar.firstElementChild;
            if (first && !first.querySelector('a')) {
              first.style.display = 'none';
            }

            var w = sidebar.offsetWidth || 240;

            // Move sidebar to the right
            sidebar.style.setProperty('position', 'fixed', 'important');
            sidebar.style.setProperty('left', 'auto', 'important');
            sidebar.style.setProperty('right', '0', 'important');
            sidebar.style.setProperty('top', '0', 'important');

            // Reserve space for fixed sidebar
            document.body.style.setProperty('margin-right', w + 'px', 'important');
          }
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

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fix);
      } else {
        fix();
      }
    })();
  </script>`;

  return html.includes('</body>')
    ? html.replace('</body>', `${script}</body>`)
    : html + script;
}

export function HtmlNoteViewer({ html }: HtmlNoteViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const processed = useMemo(() => injectOverrides(html), [html]);

  const sendTheme = useCallback(() => {
    const isDark = document.documentElement.classList.contains('dark');
    iframeRef.current?.contentWindow?.postMessage({ type: 'set-theme', dark: isDark }, '*');
  }, []);

  // Send theme whenever app theme changes
  useEffect(() => {
    const observer = new MutationObserver(sendTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [sendTheme]);

  return (
    <div className="w-full h-full">
      <iframe
        ref={iframeRef}
        srcDoc={processed}
        sandbox="allow-scripts allow-same-origin"
        className="w-full h-full border-0"
        title="Nota HTML"
        onLoad={sendTheme}
      />
    </div>
  );
}
