import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { GradesPanel } from './GradesPanel';
import type { Grade } from '@/types/subjects';

// GradesPanel/GradesTab consomem useLanguage diretamente; test-utils não
// fornece LanguageProvider, por isso mockamos aqui (mesmo padrão de
// AssignmentsTable.test.tsx).
vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'pt', t: (key: string) => key }),
}));

let mockGrades: Grade[] = [];
vi.mock('@/hooks/use-grades', () => ({
  useSubjectGrades: (subjectId: string) => {
    const grades = mockGrades.filter((g) => g.subject_id === subjectId);
    const normalized = grades.map((g) => (g.grade / (g.max_grade || 20)) * 20);
    const subjectAverage = normalized.length > 0
      ? normalized.reduce((a, b) => a + b, 0) / normalized.length
      : null;
    return { grades, subjectAverage, isLoading: false };
  },
  useCreateGrade: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateGrade: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteGrade: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

function makeGrade(overrides: Partial<Grade> = {}): Grade {
  return {
    id: `grade-${Math.random()}`,
    user_id: 'u1',
    subject_id: 'sub-a',
    name: 'Teste 1',
    grade: 15,
    max_grade: 20,
    weight: null,
    date: null,
    notes: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('GradesPanel', () => {
  beforeEach(() => {
    mockGrades = [];
  });

  it('mostra apenas as avaliações da cadeira selecionada', () => {
    mockGrades = [
      makeGrade({ id: 'g1', subject_id: 'sub-a', name: 'Teste AM1' }),
      makeGrade({ id: 'g2', subject_id: 'sub-b', name: 'Teste Prog1' }),
    ];

    render(<GradesPanel subjectId="sub-a" />);

    expect(screen.getByText('Teste AM1')).toBeInTheDocument();
    expect(screen.queryByText('Teste Prog1')).not.toBeInTheDocument();
  });

  it('mostra o estado vazio quando a cadeira não tem avaliações', () => {
    mockGrades = [makeGrade({ id: 'g1', subject_id: 'sub-b' })];

    render(<GradesPanel subjectId="sub-a" />);

    expect(screen.getByText('Ainda sem avaliações.')).toBeInTheDocument();
  });
});
