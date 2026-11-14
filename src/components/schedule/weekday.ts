// O horário desenha a semana a começar na segunda (coluna 0 = segunda, 6 = domingo).
// O JavaScript e as regras BYDAY guardadas na base de dados contam a partir de
// domingo (0 = domingo). Estas duas funções são a única ponte entre as convenções:
// misturá-las fazia as aulas de segunda aparecerem na terça.

export const BYDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

/** Coluna do horário (0 = segunda) de uma data. */
export function columnOfDate(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Dia da semana do JavaScript (0 = domingo) de uma coluna do horário. */
export function jsDayOfColumn(column: number): number {
  return (((column % 7) + 7) % 7 + 1) % 7;
}

/** Regra de recorrência semanal para uma coluna do horário. */
export function bydayOfColumn(column: number): string {
  return `BYDAY=${BYDAY_CODES[jsDayOfColumn(column)]}`;
}

/** A próxima data (hoje incluído) que calha na coluna dada. */
export function nextDateForColumn(column: number, from: Date): Date {
  const date = new Date(from);
  const diff = (jsDayOfColumn(column) - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + diff);
  return date;
}
