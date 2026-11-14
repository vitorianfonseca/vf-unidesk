import { RotateCw, WifiOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LoadErrorProps {
  title: string;
  description?: string;
  retryLabel: string;
  onRetry: () => void;
  className?: string;
}

/** Para quando os dados não chegam: diz o que falhou e dá uma forma de repetir. */
export function LoadError({ title, description, retryLabel, onRetry, className }: LoadErrorProps) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-input px-6 py-14 text-center", className)}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive-soft text-destructive" aria-hidden>
        <WifiOff className="h-5 w-5" />
      </div>
      <p className="text-base font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      <Button className="mt-5" onClick={onRetry}>
        <RotateCw />
        {retryLabel}
      </Button>
    </div>
  );
}
