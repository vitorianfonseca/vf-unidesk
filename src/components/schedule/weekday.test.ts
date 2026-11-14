import { describe, it, expect } from 'vitest';
import { bydayOfColumn, columnOfDate, jsDayOfColumn, nextDateForColumn } from './weekday';

// 9 a 15 de novembro de 2026: segunda a domingo
const monday = new Date(2026, 10, 9, 9, 0);
const sunday = new Date(2026, 10, 15, 9, 0);

describe('weekday', () => {
  it('põe a segunda na coluna 0 e o domingo na 6', () => {
    expect(columnOfDate(monday)).toBe(0);
    expect(columnOfDate(new Date(2026, 10, 10))).toBe(1);
    expect(columnOfDate(new Date(2026, 10, 14))).toBe(5);
    expect(columnOfDate(sunday)).toBe(6);
  });

  it('converte a coluna de volta no dia do JavaScript', () => {
    expect(jsDayOfColumn(0)).toBe(1);
    expect(jsDayOfColumn(5)).toBe(6);
    expect(jsDayOfColumn(6)).toBe(0);
  });

  it('ida e volta dá sempre o mesmo dia', () => {
    for (let d = 9; d <= 15; d += 1) {
      const date = new Date(2026, 10, d);
      expect(jsDayOfColumn(columnOfDate(date))).toBe(date.getDay());
    }
  });

  it('gera a regra BYDAY do dia certo', () => {
    expect(bydayOfColumn(0)).toBe('BYDAY=MO');
    expect(bydayOfColumn(6)).toBe('BYDAY=SU');
  });

  it('uma aula criada na coluna de segunda fica numa segunda-feira', () => {
    const saturday = new Date(2026, 10, 14, 10, 0);
    const date = nextDateForColumn(0, saturday);
    expect(date.getDay()).toBe(1);
    expect(date.getDate()).toBe(16);
  });

  it('se hoje já é o dia pedido, usa hoje', () => {
    expect(nextDateForColumn(0, monday).getDate()).toBe(9);
  });
});
