import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { SubjectAttendanceTab } from './SubjectAttendanceTab';
import type { Attendance } from '@/services/attendance.service';

vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({ language: 'pt', t: (key: string) => key }),
}));

let mockRecords: Attendance[] = [];

vi.mock('@/hooks/use-attendance', () => ({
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
      stats: { total: records.length, present, absent, late, excused, attendanceRate },
    };
  },
  useCreateAttendance: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteAttendance: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

function makeRecord(overrides: Partial<Attendance> = {}): Attendance {
  return {
    id: `att-${Math.random()}`,
    user_id: 'u1',
    subject_id: 'sub-a',
    date: '2026-09-10',
    status: 'present',
    notes: null,
    created_at: '2026-09-10T00:00:00Z',
    ...overrides,
  };
}

describe('SubjectAttendanceTab', () => {
  beforeEach(() => {
    mockRecords = [];
  });

  it('calcula a taxa de presença apenas com os registos da cadeira selecionada', () => {
    mockRecords = [
      makeRecord({ id: 'r1', subject_id: 'sub-a', status: 'present' }),
      makeRecord({ id: 'r2', subject_id: 'sub-a', status: 'absent' }),
      // Todos os registos de sub-b são faltas — não deveriam puxar a taxa de sub-a para baixo.
      makeRecord({ id: 'r3', subject_id: 'sub-b', status: 'absent' }),
      makeRecord({ id: 'r4', subject_id: 'sub-b', status: 'absent' }),
    ];

    render(<SubjectAttendanceTab subjectId="sub-a" minAttendancePct={75} />);

    // sub-a: 1 presente + 0 atrasos em 2 registos = 50%
    expect(screen.getByLabelText('50 %')).toBeInTheDocument();
    expect(screen.getByLabelText('1 / 2')).toBeInTheDocument();
  });

  it('mostra o estado vazio quando a cadeira não tem registos de presença', () => {
    mockRecords = [makeRecord({ id: 'r1', subject_id: 'sub-b' })];

    render(<SubjectAttendanceTab subjectId="sub-a" minAttendancePct={75} />);

    expect(screen.getByText('Ainda sem presenças.')).toBeInTheDocument();
  });
});
