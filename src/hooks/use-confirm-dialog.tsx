import { useState, useCallback, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function useConfirmDialog() {
  const [open, setOpen] = useState(false);
  const actionRef = useRef<HTMLButtonElement>(null);
  const [options, setOptions] = useState<ConfirmOptions>({
    title: '',
    description: '',
  });
  // Use a ref-like pattern: store resolve in a plain object to avoid
  // stale closures caused by re-renders resetting the ref.
  const [resolveRef, setResolveRef] = useState<{ fn: ((value: boolean) => void) | null }>({ fn: null });

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    setOptions(opts);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      // Wrap in an object so setState doesn't interpret it as an updater fn
      setResolveRef({ fn: resolve });
    });
  }, []);

  const handleConfirm = useCallback(() => {
    setOpen(false);
    resolveRef.fn?.(true);
    setResolveRef({ fn: null });
  }, [resolveRef]);

  const handleCancel = useCallback(() => {
    setOpen(false);
    resolveRef.fn?.(false);
    setResolveRef({ fn: null });
  }, [resolveRef]);

  // Return JSX directly — NOT a component function.
  // Returning a component function causes React to unmount/remount on every
  // parent render (new function reference = new component type), which breaks
  // Radix UI's open/close transition and focus management.
  const confirmDialogJsx = (
    <AlertDialog open={open} onOpenChange={(v) => !v && handleCancel()}>
      <AlertDialogContent
        className="max-w-sm rounded-2xl border-0 shadow-2xl p-0 overflow-hidden"
        onOpenAutoFocus={(e) => { e.preventDefault(); actionRef.current?.focus(); }}
      >
        <div className="p-6 pb-5">
          {options.destructive && (
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <Trash2 className="h-4.5 w-4.5 text-destructive" />
            </div>
          )}
          <AlertDialogHeader className="space-y-1.5">
            <AlertDialogTitle className="text-base font-semibold tracking-tight">
              {options.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed">
              {options.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
        </div>
        <div className="border-t border-border/50 bg-secondary/30 px-6 py-4">
          <AlertDialogFooter className="flex-row gap-2 sm:gap-2 sm:space-x-0">
            <AlertDialogCancel
              onClick={handleCancel}
              className="flex-1 h-9 rounded-lg border-border/60 bg-background text-sm font-medium hover:bg-secondary mt-0"
            >
              {options.cancelLabel || 'Cancelar'}
            </AlertDialogCancel>
            <AlertDialogAction
              ref={actionRef}
              onClick={handleConfirm}
              className={`flex-1 h-9 rounded-lg text-sm font-medium ${
                options.destructive
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/85'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              {options.confirmLabel || 'Confirmar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { confirm, confirmDialogJsx };
}
