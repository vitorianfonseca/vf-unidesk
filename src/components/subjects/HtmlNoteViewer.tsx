import { useRef, useEffect, useCallback, useMemo } from 'react';

interface HtmlNoteViewerProps {
  html: string;
  noteId?: string;
  onUpdateHtml?: (noteId: string, newHtml: string) => void;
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
      // Theme sync: listen for set-theme from parent
      window.addEventListener('message', function(e) {
        if (e.data && e.data.type === 'set-theme') {
          var d = e.data.dark;
          document.documentElement.classList.toggle('dark', d);
          document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
          if (document.body) {
            document.body.classList.toggle('dark', d);
            document.body.setAttribute('data-theme', d ? 'dark' : 'light');
          }
        }
      });

      function fix() {
        var sidebar = document.querySelector('.sidebar') ||
                      document.querySelector('[class*="sidebar"]');

        var isMobile = window.innerWidth < 768;

        if (sidebar) {
          if (isMobile) {
            // Same as desktop: hide title, position sidebar on the right as a drawer
            var firstMobile = sidebar.firstElementChild;
            if (firstMobile && !firstMobile.querySelector('a')) {
              firstMobile.style.display = 'none';
            }

            sidebar.style.setProperty('display', 'none', 'important');
            sidebar.style.setProperty('position', 'fixed', 'important');
            sidebar.style.setProperty('top', '0', 'important');
            sidebar.style.setProperty('right', '0', 'important');
            sidebar.style.setProperty('left', 'auto', 'important');
            sidebar.style.setProperty('bottom', '0', 'important');
            sidebar.style.setProperty('width', '280px', 'important');
            sidebar.style.setProperty('max-width', '85vw', 'important');
            sidebar.style.setProperty('z-index', '9999', 'important');
            sidebar.style.setProperty('overflow-y', 'auto', 'important');
            sidebar.style.setProperty('padding', '16px', 'important');
            sidebar.style.setProperty('box-shadow', '-4px 0 24px rgba(0,0,0,0.18)', 'important');
            document.body.style.removeProperty('margin-right');

            // Backdrop
            var backdrop = document.createElement('div');
            backdrop.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.35);z-index:9998;';
            document.body.appendChild(backdrop);

            // Toggle button — pill aligned with "Reportar bug" button (same right, above it)
            var btn = document.createElement('button');
            btn.id = '__toc_btn__';
            btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="12" y2="18"/></svg><span style="font-size:13px;font-weight:500;letter-spacing:-0.01em">Índice</span>';
            btn.style.cssText = 'position:fixed;bottom:24px;right:16px;z-index:10000;height:40px;padding:0 12px 0 10px;border-radius:20px;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;box-shadow:0 2px 10px rgba(0,0,0,0.22);background:rgba(15,23,42,0.82);color:#fff;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:inherit;';

            var isOpen = false;
            function openSidebar() {
              isOpen = true;
              sidebar.style.setProperty('display', 'block', 'important');
              backdrop.style.display = 'block';
            }
            function closeSidebar() {
              isOpen = false;
              sidebar.style.setProperty('display', 'none', 'important');
              backdrop.style.display = 'none';
            }
            btn.addEventListener('click', openSidebar);
            backdrop.addEventListener('click', closeSidebar);
            document.body.appendChild(btn);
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

  // Inject themeInit early in <head> so the note starts with the correct theme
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

  return result.includes('</body>')
    ? result.replace('</body>', `${script}</body>`)
    : result + script;
}

export function HtmlNoteViewer({ html }: HtmlNoteViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const processed = useMemo(() => injectOverrides(html), [html]);

  const sendTheme = useCallback(() => {
    const isDark = document.documentElement.classList.contains('dark');

    // Direct DOM manipulation — most reliable with allow-same-origin
    const iframeDoc = iframeRef.current?.contentDocument;
    if (iframeDoc) {
      iframeDoc.documentElement.classList.toggle('dark', isDark);
      iframeDoc.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      if (iframeDoc.body) {
        iframeDoc.body.classList.toggle('dark', isDark);
        iframeDoc.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
      }
    }

    // Also postMessage as fallback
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
