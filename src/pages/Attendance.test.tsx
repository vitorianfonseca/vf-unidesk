import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import Attendance from './Attendance';
import type { AcademicEvent } from '@/services/academic-events.service';
import type { Attendance as AttendanceRecord } from '@/services/attendance.service';
import type { Subject } from '@/types/subjects';

// Attendance consome useLanguage e DashboardLayout diretamente; test-utils não
// fornece esses providers, por isso mockamos aqui (mesmo padrão de
// AssignmentsTable.test.tsx).
vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'pt', t: (key: string) => key }),
}));

vi.mock('@/components/layout/DashboardLayout', () => ({
  DashboardLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockToast = vi.fn();
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: mockToast }),
}));

let mockSubjects: Subject[] = [];
vi.mock('@/hooks/use-subjects', () => ({
  useSubjects: () => ({ subjects: mockSubjects, isLoading: false, error: null }),
}));

let mockEvents: AcademicEvent[] = [];
vi.mock('@/hooks/use-academic-events', () => ({
  useAcademicEvents: () => ({ events: mockEvents, isLoading: false, error: null }),
}));

let mockRecords: AttendanceRecord[] = [];
const mockCreateMutateAsync = vi.fn();
const mockUpdateMutateAsync = vi.fn();

vi.mock('@/hooks/use-attendance', () => ({
  useAttendance: () => ({ records: mockRecords, isLoading: false, error: null }),
  useSubjectAttendance: (subjectId: string) => {
    const records = mockRecords.filter((r) => r.subject_id === subjectId);
    const present = records.filter((r) => r.status === 'present').length;
    const late = records.filter((r) => r.status === 'late').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const excused = records.filter((r) => r.status === 'excused').length;
    const validTotal = records.length - excused;
    const attendanceRate = validTotal > 0 ? Math.round(((present + late) / validTotal) * 100) : 100;
    return {
      records,
      isLoading: false,
      error: null,
      stats: { total: records.length, present, absent, late, excused, attendanceRate },
    };
  },
  useCreateAttendance: () => ({ mutateAsync: mockCreateMutateAsync, isPending: false }),
  useUpdateAttendance: () => ({ mutateAsync: mockUpdateMutateAsync, isPending: false }),
}));

function makeSubject(overrides: Partial<Subject> = {}): Subject {
  return {
    id: 'sub-1',
    user_id: 'u1',
    name: 'Análise Matemática I',
    slug: 'analise-matematica-i',
    abbreviation: 'AM1',
    min_attendance_pct: 75,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function makeEvent(overrides: Partial<AcademicEvent> = {}): AcademicEvent {
  return {
    id: 'evt-1',
    user_id: 'u1',
    subject_id: 'sub-1',
    title: 'Aula de AM1',
    abbreviation: 'AM1',
    description: null,
    event_type: 'class',
    start_time: new Date().toISOString(),
    end_time: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    location: null,
    is_recurring: false,
    recurrence_rule: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Attendance page', () => {
  beforeEach(() => {
    mockSubjects = [];
    mockEvents = [];
    mockRecords = [];
    mockCreateMutateAsync.mockReset().mockResolvedValue(undefined);
    mockUpdateMutateAsync.mockReset().mockResolvedValue(undefined);
    mockToast.mockReset();
  });

  it('não rebenta quando uma aula de hoje não tem subject_id', () => {
    mockSubjects = [makeSubject()];
    mockEvents = [makeEvent({ id: 'evt-no-subject', subject_id: null })];

    expect(() => render(<Attendance />)).not.toThrow();
    expect(
      screen.getByText(/ainda não está associada a uma cadeira/i)
    ).toBeInTheDocument();
  });

  it('mostra o estado vazio quando não há cadeiras', () => {
    mockSubjects = [];

    render(<Attendance />);

    expect(screen.getByText('Sem cadeiras')).toBeInTheDocument();
  });

  it('mostra o estado vazio quando há cadeiras mas nenhum registo de presença', () => {
    mockSubjects = [makeSubject()];
    mockRecords = [];

    render(<Attendance />);

    expect(screen.getByText('Sem registos de presenças')).toBeInTheDocument();
  });

  it('mostra "sem aulas hoje" quando não há eventos de hoje', () => {
    mockSubjects = [makeSubject()];
    mockEvents = [];

    render(<Attendance />);

    expect(screen.getByText(/não tens aulas marcadas para hoje/i)).toBeInTheDocument();
  });

  it('regista presença ao clicar num botão de estado para uma aula de hoje', async () => {
    mockSubjects = [makeSubject()];
    mockEvents = [makeEvent()];
    mockRecords = [];

    render(<Attendance />);

    fireEvent.click(screen.getByRole('button', { name: /Presente/i }));

    await waitFor(() => {
      expect(mockCreateMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ subject_id: 'sub-1', status: 'present', notes: null })
      );
    });
  });
});
