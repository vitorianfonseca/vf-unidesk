import { lazy, Suspense, type ComponentProps } from 'react';
import { Loader2 } from 'lucide-react';

import type { PDFViewer as PDFViewerType } from './PDFViewer';

// O leitor de PDF (pdf.js) só é descarregado quando se abre um PDF.
const Viewer = lazy(() => import('./PDFViewer').then((module) => ({ default: module.PDFViewer })));

export function PDFViewer(props: ComponentProps<typeof PDFViewerType>) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center" aria-busy="true">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <Viewer {...props} />
    </Suspense>
  );
}
