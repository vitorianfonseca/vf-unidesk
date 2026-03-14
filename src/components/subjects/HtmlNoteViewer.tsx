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
        if (!sidebar) return;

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

        // Adjust main content
        var main = document.querySelector('.main') ||
                   document.querySelector('[class*="main-content"]') ||
                   document.querySelector('main');
        if (main) {
          main.style.setProperty('margin-left', '0', 'important');
          main.style.setProperty('margin-right', w + 'px', 'important');
          main.style.setProperty('max-width', '100%', 'important');
        }
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fix);
      } else {
        fix();
      }
    })();
  <\/script>`;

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
