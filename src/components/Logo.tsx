import { cn } from '@/lib/utils';

interface LogoProps {
  /** Classes de tipografia do texto (tamanho, peso, cor). */
  className?: string;
  /** Folga horizontal entre a palavra e a forma, em px. */
  padX?: number;
  /** Folga vertical entre a palavra e a forma, em px. */
  padY?: number;
  /** Raio dos cantos, em px. */
  radius?: number;
}

/**
 * O wordmark do Unidesk: a palavra, assente numa forma geométrica discreta.
 *
 * A forma fica estritamente por trás — não toca nas letras nem lhes passa por
 * cima. Usa a cor do texto com opacidade baixa, por isso escurece no tema claro
 * e clareia no escuro, em vez de ser preto fixo que desapareceria em fundo
 * escuro.
 */
export function Logo({
  className,
  padX = 14,
  padY = 6,
  radius = 14,
}: LogoProps) {
  return (
    <span className={cn('relative inline-block whitespace-nowrap', className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bg-foreground/[0.07]"
        style={{
          left: -padX,
          right: -padX,
          top: -padY,
          bottom: -padY,
          borderRadius: radius,
        }}
      />
      <span className="relative">Unidesk</span>
    </span>
  );
}
