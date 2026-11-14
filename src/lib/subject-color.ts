const HEX = /^#[0-9a-f]{6}$/i;

/** A cor de uma cadeira. Sem cor escolhida, usa a cor do tema. */
export function subjectColor(subject: { color?: string | null } | null | undefined): string {
  const color = subject?.color?.trim();
  return color && HEX.test(color) ? color : 'hsl(var(--primary))';
}

/** Sigla curta de uma cadeira: a abreviatura, ou as iniciais do nome. */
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
