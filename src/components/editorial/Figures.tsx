import type { ReactNode } from "react";

import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

export interface Figure {
  label: string;
  /** Número a mostrar. Se for `number`, sobe de zero ao aparecer. */
  value: number | string | null;
  /** Casas decimais quando `value` é número. */
  decimals?: number;
  unit?: string;
  note?: ReactNode;
}

function FigureValue({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const shown = useCountUp(value) ?? 0;
  return <>{shown.toFixed(decimals).replace('.', ',')}</>;
}

/** Uma fila de números grandes em serifa fina, separados só por linhas. */
export function Figures({ items, className }: { items: Figure[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-8 gap-y-5", items.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3", className)}>
      {items.map((f) => (
        <div key={f.label} className="border-t hair pt-3">
          <dt className="t-label">{f.label}</dt>
          {/* O valor final vai no rótulo: quem usa leitor de ecrã não ouve a contagem a subir. */}
          <dd
            className="mt-1.5 flex items-baseline gap-2"
            aria-label={`${f.value === null ? '—' : typeof f.value === 'number' ? f.value.toFixed(f.decimals ?? 0).replace('.', ',') : f.value}${f.unit ? ` ${f.unit}` : ''}`}
          >
            <span className="t-num text-[clamp(32px,3vw,44px)]">
              {f.value === null ? '—' : typeof f.value === 'number' ? <FigureValue value={f.value} decimals={f.decimals} /> : f.value}
            </span>
            {f.unit && <span className="t-thin text-[16px] normal-case">{f.unit}</span>}
          </dd>
          {f.note && <p className="mt-1 text-[12.5px] text-muted-foreground">{f.note}</p>}
        </div>
      ))}
    </dl>
  );
}
