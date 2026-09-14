import { cn } from '@/lib/utils';

interface LogoProps {
  /** Classes de tipografia do texto (tamanho, peso). */
  className?: string;
  /** Espessura do traço, relativa ao tamanho do texto. */
  strokeWidth?: number;
}

/**
 * O wordmark do Unidesk: o texto, com um traço desenhado por trás.
 *
 * O traço é um SVG em vez de imagem para acompanhar o tamanho do texto e
 * seguir a cor do tema — em fundo claro fica escuro, em fundo escuro clareia,
 * sem ficar invisível como aconteceria com preto fixo.
 */
export function Logo({ className, strokeWidth = 5 }: LogoProps) {
  return (
    <span className={cn('relative inline-block whitespace-nowrap', className)}>
      <svg
        viewBox="0 0 240 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-6%] top-[-14%] h-[128%] w-[112%] text-foreground/85"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Sweep diagonal que atravessa a palavra e volta sobre si mesmo */}
        <path
          d="M232 16 C 186 38, 128 60, 66 78 C 36 87, 10 88, 16 75 C 22 62, 74 46, 124 32 C 164 21, 204 13, 230 9"
          strokeWidth={strokeWidth}
        />
        {/* Segundo traço, mais curto e leve, a fechar o gesto em baixo */}
        <path
          d="M158 90 C 116 95, 56 93, 30 84"
          strokeWidth={strokeWidth * 0.62}
          className="opacity-70"
        />
      </svg>
      <span className="relative">Unidesk</span>
    </span>
  );
}
