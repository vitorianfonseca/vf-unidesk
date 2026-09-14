import { cn } from '@/lib/utils';
import logoSrc from '@/assets/unidesk-logo.png';

interface LogoProps {
  /** Altura em pixéis. A largura acompanha, mantendo a proporção 2000×834. */
  height?: number;
  className?: string;
}

/**
 * O wordmark do Unidesk — já contém a palavra, com o traço lima por trás,
 * por isso substitui o texto em vez de o acompanhar.
 *
 * O PNG tem o lettering em cinzento escuro, que desaparece em fundo escuro.
 * O filtro do modo escuro inverte e repõe a matiz, para o lettering clarear
 * sem o lima virar roxo.
 */
export function Logo({ height = 24, className }: LogoProps) {
  return (
    <img
      src={logoSrc}
      alt="Unidesk"
      height={height}
      style={{ height }}
      className={cn(
        'w-auto select-none shrink-0',
        'dark:invert dark:hue-rotate-180',
        className
      )}
      draggable={false}
    />
  );
}
