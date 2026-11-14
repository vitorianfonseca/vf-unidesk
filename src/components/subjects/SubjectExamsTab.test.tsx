import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { SubjectExamsTab } from './SubjectExamsTab';
import type { Exam, Assignment } from '@/types/subjects';

vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'pt', t: (key: string) => key }),
}));

let mockExams: Exam[] = [];
let mockAssignments: Assignment[] = [];

vi.mock('@/hooks/use-exams', () => ({
  useSubjectExams: (subjectId: string) => ({
    data: mockExams.filter((e) => e.subject_id === subjectId),
    isLoading: false,
  }),
  useCreateExam: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateExam: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteExam: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useMarkExamCompleted: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/use-assignments', () => ({
  useSubjectAssignments: (subjectId: string) => ({
    data: mockAssignments.filter((a) => a.subject_id === subjectId),
    isLoading: false,
  }),
  useCreateAssignment: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateAssignment: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteAssignment: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateAssignmentStatus: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

function makeExam(overrides: Partial<Exam> = {}): Exam {
  return {
    id: `exam-${Math.random()}`,
    user_id: 'u1',
    subject_id: 'sub-a',
    title: 'Exame Normal',
    date: '2026-12-01T09:00:00.000Z',
    duration: 120,
    room: null,
    type: 'normal',
    notes: null,
    is_completed: false,
    grade: null,
    max_grade: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function makeAssignment(overrides: Partial<Assignment> = {}): Assignment {
  return {
    id: `assignment-${Math.random()}`,
    user_id: 'u1',
    subject_id: 'sub-a',
    title: 'Trabalho Final',
    description: null,
    due_date: '2026-12-05T00:00:00.000Z',
    priority: 'medium',
    status: 'pending',
    grade: null,
    max_grade: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('SubjectExamsTab', () => {
  beforeEach(() => {
    mockExams = [];
    mockAssignments = [];
  });

  it('mostra apenas os exames e trabalhos da cadeira selecionada', () => {
    mockExams = [
      makeExam({ id: 'e1', subject_id: 'sub-a', title: 'Exame AM1' }),
      makeExam({ id: 'e2', subject_id: 'sub-b', title: 'Exame Prog1' }),
    ];
    mockAssignments = [
      makeAssignment({ id: 'a1', subject_id: 'sub-a', title: 'Trabalho AM1' }),
      makeAssignment({ id: 'a2', subject_id: 'sub-b', title: 'Trabalho Prog1' }),
    ];

    render(<SubjectExamsTab subjectId="sub-a" />);

    expect(screen.getByText('Exame AM1')).toBeInTheDocument();
    expect(screen.getByText('Trabalho AM1')).toBeInTheDocument();
    expect(screen.queryByText('Exame Prog1')).not.toBeInTheDocument();
    expect(screen.queryByText('Trabalho Prog1')).not.toBeInTheDocument();
  });

  it('mostra o estado vazio quando a cadeira não tem exames nem trabalhos', () => {
    mockExams = [makeExam({ id: 'e1', subject_id: 'sub-b' })];
    mockAssignments = [makeAssignment({ id: 'a1', subject_id: 'sub-b' })];

    render(<SubjectExamsTab subjectId="sub-a" />);

    expect(screen.getByText('Sem exames nem trabalhos.')).toBeInTheDocument();
  });
});
