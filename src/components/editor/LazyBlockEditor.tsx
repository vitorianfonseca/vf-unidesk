import { lazy, Suspense, type ComponentProps } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import type { BlockEditor as BlockEditorType } from './BlockEditor';

export type { HeadingItem, BlockEditorHandle } from './BlockEditor';

// O editor (BlockNote, Monaco, Shiki) pesa mais de 2 MB. Só é descarregado
// quando se abre uma nota, em vez de vir com a página da cadeira.
const Editor = lazy(() => import('./BlockEditor').then((module) => ({ default: module.BlockEditor })));

function EditorSkeleton() {
  return (
    <div className="space-y-4 px-[54px] py-10" aria-busy="true">
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

export function BlockEditor(props: ComponentProps<typeof BlockEditorType>) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <Editor {...props} />
    </Suspense>
  );
}
