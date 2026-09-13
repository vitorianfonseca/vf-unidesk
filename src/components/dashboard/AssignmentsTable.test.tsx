import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { AssignmentsTable } from '@/components/dashboard/AssignmentsTable';

// AssignmentsTable consome useLanguage diretamente; test-utils não fornece
// LanguageProvider, por isso mockamos aqui (mesmo padrão de AppSidebar.test.tsx).
vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({
    language: 'pt',
    t: (key: string) => key,
  }),
}));

vi.mock('@/hooks/use-assignments', () => ({
  useAssignments: () => ({
    assignments: [
      {
        id: '1',
        user_id: 'u1',
        subject_id: null,
        title: 'Trabalho sem prazo',
        description: null,
        due_date: null,
        priority: 'medium',
        status: 'pending',
        grade: null,
        max_grade: null,
        is_completed: false,
        created_at: '2026-09-01T00:00:00Z',
        updated_at: '2026-09-01T00:00:00Z',
      },
    ],
    isLoading: false,
  }),
}));

vi.mock('@/hooks/use-subjects', () => ({
  useSubjects: () => ({ subjects: [] }),
}));

describe('AssignmentsTable', () => {
  it('não rebenta quando um trabalho não tem data de entrega', () => {
    expect(() => render(<AssignmentsTable />)).not.toThrow();
  });

  it('mostra o estado vazio quando o único trabalho não tem data', () => {
    render(<AssignmentsTable />);
    expect(screen.queryByText('Trabalho sem prazo')).not.toBeInTheDocument();
  });
});
