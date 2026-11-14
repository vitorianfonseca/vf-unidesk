import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  /** Ligação para o ecrã completo, à direita do título. */
  link?: { to: string; label: string };
  children: ReactNode;
  className?: string;
  /** Sem padding no corpo, para listas que vão de margem a margem. */
  flush?: boolean;
}

/** Um bloco do "Hoje": título pequeno, ligação opcional e conteúdo numa folha. */
export function Panel({ title, link, children, className, flush = false }: PanelProps) {
  return (
    <section className={cn("rounded-xl border border-border bg-card", className)}>
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
        <h2 className="section-label font-sans tracking-normal">{title}</h2>
        {link && (
          <Link
            to={link.to}
            className="group inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {link.label}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px" />
          </Link>
        )}
      </div>
      <div className={cn(!flush && "px-5 pb-5")}>{children}</div>
    </section>
  );
}
