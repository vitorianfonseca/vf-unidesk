import { describe, it, expect } from 'vitest';
import { simulateGrade } from './grade-simulator';

const g = (grade: number, weight: number | null, max_grade: number | null = 20) => ({ grade, weight, max_grade });

describe('simulateGrade', () => {
  it('sem avaliações, tudo está por fazer e precisa-se do próprio alvo', () => {
    const r = simulateGrade([], 9.5);
    expect(r.status).toBe('open');
    expect(r.remainingWeight).toBe(100);
    expect(r.needed).toBeCloseTo(9.5, 5);
  });

  it('40 % com 12 valores: precisa de 7,83 nos 60 % que faltam para 9,5', () => {
    const r = simulateGrade([g(12, 40)], 9.5);
    expect(r.status).toBe('open');
    expect(r.remainingWeight).toBe(60);
    expect(r.needed).toBeCloseTo(7.8333, 3);
  });

  it('converte escalas diferentes antes de fazer contas', () => {
    const r = simulateGrade([g(60, 40, 100)], 9.5);
    expect(r.needed).toBeCloseTo(7.8333, 3);
  });

  it('com tudo avaliado devolve a nota final e nenhum "preciso de"', () => {
    const r = simulateGrade([g(12, 40), g(16, 60)], 9.5);
    expect(r.status).toBe('complete');
    expect(r.needed).toBeNull();
    expect(r.final).toBeCloseTo(14.4, 5);
  });

  it('diz que já não chega quando nem 20 no que falta alcança o alvo', () => {
    const r = simulateGrade([g(4, 80)], 9.5);
    expect(r.status).toBe('unreachable');
    expect(r.needed).toBeGreaterThan(20);
    expect(r.best).toBeCloseTo(7.2, 5);
  });

  it('diz que já está garantido quando 0 no que falta chega', () => {
    const r = simulateGrade([g(19, 60)], 9.5);
    expect(r.status).toBe('secured');
    expect(r.needed).toBe(0);
    expect(r.worst).toBeCloseTo(11.4, 5);
  });

  it('pesos acima de 100 são normalizados e contam como tudo avaliado', () => {
    const r = simulateGrade([g(10, 60), g(20, 60)], 9.5);
    expect(r.status).toBe('complete');
    expect(r.final).toBeCloseTo(15, 5);
  });

  it('pede os pesos quando alguma avaliação não tem peso', () => {
    const r = simulateGrade([g(12, 40), g(15, null)], 9.5);
    expect(r.status).toBe('no-weights');
    expect(r.needed).toBeNull();
  });

  it('ignora pesos negativos ou a zero como "sem peso"', () => {
    expect(simulateGrade([g(12, 0)], 9.5).status).toBe('no-weights');
    expect(simulateGrade([g(12, -10)], 9.5).status).toBe('no-weights');
  });

  it('limita o alvo a 0–20 e não devolve NaN com entradas estranhas', () => {
    const r = simulateGrade([g(12, 40)], Number.NaN);
    expect(Number.isNaN(r.needed as number)).toBe(false);
    expect(simulateGrade([g(12, 40)], 50).target).toBe(20);
    expect(simulateGrade([g(12, 40)], -3).target).toBe(0);
  });
});
