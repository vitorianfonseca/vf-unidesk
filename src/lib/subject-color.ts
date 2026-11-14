/** A cor de uma cadeira, ou um neutro quando ainda não tem cor escolhida. */
export function subjectColor(subject: { color?: string | null } | null | undefined): string {
  const color = subject?.color?.trim();
  return color && /^#[0-9a-f]{6}$/i.test(color) ? color : 'hsl(var(--muted-foreground))';
}

/** Sigla curta de uma cadeira para etiquetas: a abreviatura, ou as iniciais do nome. */
export function subjectShortName(subject: { abbreviation?: string | null; code?: string | null; name: string }): string {
  const explicit = subject.abbreviation?.trim() || subject.code?.trim();
  if (explicit) return explicit;
  return subject.name
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .map((word) => word[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
}
