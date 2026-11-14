import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface QuietProps {
  title: string;
  body?: string;
  /** Ligações ou botões com a ação seguinte. */
  children?: ReactNode;
  className?: string;
}

/** Estado vazio: uma frase em serifa fina, uma linha de contexto e a ação seguinte. */
export function Quiet({ title, body, children, className }: QuietProps) {
  return (
    <div className={cn("py-14", className)}>
      <p className="t-thin text-[clamp(30px,3.6vw,48px)] normal-case">{title}</p>
      {body && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">{body}</p>}
      {children && <div className="mt-6 flex flex-wrap items-center gap-6">{children}</div>}
    </div>
  );
}

/** Rótulo de secção sobre uma linha fina, com espaço para uma ação à direita. */
export function SectionLabel({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-2 flex items-center justify-between gap-4 border-t hair pt-4", className)}>
      <h2 className="t-label">{children}</h2>
      {action}
    </div>
  );
}
