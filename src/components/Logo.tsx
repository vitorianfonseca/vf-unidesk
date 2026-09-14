import { cn } from '@/lib/utils';

interface LogoProps {
  /** Classes de tipografia do texto (tamanho, peso, cor). */
  className?: string;
  /** Espessura do traço no sistema de coordenadas do SVG (viewBox 240×100). */
  strokeWidth?: number;
}

/**
 * O wordmark do Unidesk: a palavra, com o traço diagonal por trás.
 *
 * O traço usa `hsl(var(--primary))`, a variável que o ColorThemeProvider
 * reescreve quando se muda a cor nas Definições — por isso acompanha o tema
 * em tempo real, em vez de ficar preso a um lima fixo.
 */
export function Logo({ className, strokeWidth = 7 }: LogoProps) {
  return (
    <span className={cn('relative inline-block whitespace-nowrap', className)}>
      <svg
        viewBox="0 0 240 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9%] top-[-22%] h-[150%] w-[118%]"
        fill="none"
        stroke="hsl(var(--primary))"
        strokeLinecap="round"
      >
        <path
          d="M234 18 C 186 40, 126 62, 64 80 C 34 89, 8 90, 14 77 C 20 64, 74 48, 124 34 C 164 23, 206 15, 232 11"
          strokeWidth={strokeWidth}
        />
      </svg>
      <span className="relative">Unidesk</span>
    </span>
  );
}
