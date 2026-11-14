// "Quanto preciso no que falta?" — contas sobre os pesos das avaliações de uma cadeira.
// Tudo na escala 0–20.

export interface SimulatorGrade {
  grade: number;
  max_grade: number | null;
  /** Peso na nota final, em percentagem. */
  weight: number | null;
}

export type SimulationStatus =
  /** Falta avaliar parte da cadeira e o alvo ainda é possível. */
  | 'open'
  /** O alvo já está garantido, mesmo com 0 no que falta. */
  | 'secured'
  /** Nem com 20 no que falta se chega ao alvo. */
  | 'unreachable'
  /** Os pesos já somam 100 % (ou mais): não falta nada. */
  | 'complete'
  /** Há avaliações sem peso: não dá para fazer a conta. */
  | 'no-weights';

export interface Simulation {
  status: SimulationStatus;
  target: number;
  /** Peso já avaliado, 0–100. */
  assessedWeight: number;
  /** Peso por avaliar, 0–100. */
  remainingWeight: number;
  /** Nota necessária no que falta. `null` quando não se aplica. */
  needed: number | null;
  /** Nota final, quando já está tudo avaliado. */
  final: number | null;
  /** Nota final com 20 em tudo o que falta. */
  best: number | null;
  /** Nota final com 0 em tudo o que falta. */
  worst: number | null;
}

export const PASS_MARK = 9.5;

export function simulateGrade(grades: SimulatorGrade[], target: number): Simulation {
  const safeTarget = Number.isFinite(target) ? Math.max(0, Math.min(20, target)) : PASS_MARK;
  const base = { target: safeTarget, needed: null, final: null, best: null, worst: null };

  if (grades.some((g) => !(g.weight && g.weight > 0))) {
    return { ...base, status: 'no-weights', assessedWeight: 0, remainingWeight: 0 };
  }

  let assessedWeight = 0;
  let points = 0; // soma de nota (0–20) × peso
  for (const g of grades) {
    const scale = g.max_grade && g.max_grade > 0 ? g.max_grade : 20;
    const weight = g.weight as number;
    points += (g.grade / scale) * 20 * weight;
    assessedWeight += weight;
  }

  if (assessedWeight >= 100) {
    return { ...base, status: 'complete', assessedWeight: 100, remainingWeight: 0, final: points / assessedWeight };
  }

  const remainingWeight = 100 - assessedWeight;
  const needed = (safeTarget * 100 - points) / remainingWeight;
  const worst = points / 100;
  const best = (points + 20 * remainingWeight) / 100;

  if (needed <= 0) return { ...base, status: 'secured', assessedWeight, remainingWeight, needed: 0, best, worst };
  if (needed > 20) return { ...base, status: 'unreachable', assessedWeight, remainingWeight, needed, best, worst };
  return { ...base, status: 'open', assessedWeight, remainingWeight, needed, best, worst };
}
