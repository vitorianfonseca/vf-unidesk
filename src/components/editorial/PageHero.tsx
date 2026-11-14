import type { ReactNode } from "react";

import { PageTitle } from "./PageTitle";

interface PageHeroProps {
  /** Linha pesada, em grotesca. */
  heavy: string;
  /** Linha fina, em serifa, colada por baixo. */
  thin: string;
  /** Palavra a pincel, em lima, por cima das duas. */
  script?: string;
  /** Uma linha de contexto, à direita. */
  meta?: ReactNode;
  actions?: ReactNode;
}

/** O título de todas as páginas: grotesca pesada e serifa fina empilhadas, com a letra a pincel por cima. */
export function PageHero({ heavy, thin, script, meta, actions }: PageHeroProps) {
  return (
    <header className="relative mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
      <PageTitle heavy={heavy} thin={thin} script={script} />
      {(meta || actions) && (
        <div className="relative z-[3] flex flex-col items-start gap-4 md:items-end md:pb-2">
          {meta && <p className="max-w-xs text-[15px] leading-relaxed text-muted-foreground md:text-right">{meta}</p>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
    </header>
  );
}
