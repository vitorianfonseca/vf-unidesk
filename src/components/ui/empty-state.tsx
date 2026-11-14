import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  /** A ação que tira o ecrã do vazio. */
  action?: { label: string; onClick: () => void; icon?: LucideIcon };
  /** Para ações que não cabem num botão simples (um link, dois botões). */
  children?: ReactNode;
  /** `compact` para blocos dentro de cartões; `page` para ecrãs inteiros. */
  size?: "compact" | "page";
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, children, size = "page", className }: EmptyStateProps) {
  const ActionIcon = action?.icon;
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        size === "page" ? "px-6 py-16" : "px-4 py-8",
        className,
      )}
    >
      {Icon && (
        <div
          className={cn(
            "mb-4 flex items-center justify-center rounded-xl bg-secondary text-muted-foreground",
            size === "page" ? "h-12 w-12" : "h-10 w-10",
          )}
          aria-hidden
        >
          <Icon className={size === "page" ? "h-5 w-5" : "h-4 w-4"} />
        </div>
      )}
      <p className={cn("font-semibold text-foreground", size === "page" ? "text-base" : "text-sm")}>{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && (
        <Button variant="primary" size={size === "page" ? "default" : "sm"} className="mt-5" onClick={action.onClick}>
          {ActionIcon && <ActionIcon />}
          {action.label}
        </Button>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
