import type { CSSProperties } from 'react';
import { readableInkOn } from '@/hooks/useColorTheme';

const HEX = /^#[0-9a-f]{6}$/i;

/** A cor de uma cadeira. Sem cor escolhida, usa a cor do tema. */
export function subjectColor(subject: { color?: string | null } | null | undefined): string {
  const color = subject?.color?.trim();
  return color && HEX.test(color) ? color : 'hsl(var(--primary))';
}

/** Fundo e letra para um bloco pintado com a cor da cadeira, com texto sempre legível. */
export function subjectTileStyle(subject: { color?: string | null } | null | undefined): CSSProperties {
  const color = subject?.color?.trim();
  if (!color || !HEX.test(color)) {
    return { background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' };
  }
  return { background: color, color: readableInkOn(color) === 'ink' ? '#16170F' : '#FFFFFF' };
}

/** Sigla curta de uma cadeira para etiquetas: a abreviatura, ou as iniciais do nome. */
export function subjectShortName(subject: { abbreviation?: string | null; code?: string | null; name: string }): string {
  const explicit = subject.abbreviation?.trim() || subject.code?.trim();
  if (explicit) return explicit.slice(0, 5).toUpperCase();
  return subject.name
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .map((word) => word[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
}
