import { describe, it, expect, vi, beforeEach } from 'vitest';
import { attendanceService } from './attendance.service';
import type { Attendance } from './attendance.service';
import { supabase } from '@/integrations/supabase/client';

// Helper to create a fresh mock chain for each from() call
function createMockChain() {
  return {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    ilike: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn(),
  };
}

vi.mock('@/integrations/supabase/client', () => {
  return {
    supabase: {
      from: vi.fn(() => createMockChain()),
      auth: {
        getUser: vi.fn(),
      },
      channel: vi.fn(() => ({
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn(),
      })),
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn(),
          remove: vi.fn(),
          createSignedUrl: vi.fn(),
          getPublicUrl: vi.fn(),
        })),
      },
    },
  };
});

const mockFrom = supabase.from as ReturnType<typeof vi.fn>;
const mockGetUser = supabase.auth.getUser as ReturnType<typeof vi.fn>;

describe('attendanceService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all attendance records ordered by date descending', async () => {
      const mockRecords = [
        { id: '1', date: '2024-01-02', status: 'present' },
        { id: '2', date: '2024-01-01', status: 'absent' },
      ];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockRecords, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await attendanceService.getAll();

      expect(mockFrom).toHaveBeenCalledWith('attendance');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.order).toHaveBeenCalledWith('date', { ascending: false });
      expect(result).toEqual(mockRecords);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: null, error: { message: 'DB error' } });
      mockFrom.mockReturnValue(chain);

      await expect(attendanceService.getAll()).rejects.toEqual({ message: 'DB error' });
    });
  });

  describe('create', () => {
    it('should create an attendance record with the authenticated user id', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const newAttendance = {
        subject_id: 'sub-1',
        date: '2024-01-15',
        status: 'present' as const,
        notes: null,
      };
      const createdRecord = { id: 'att-1', ...newAttendance, user_id: 'user-1' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: createdRecord, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await attendanceService.create(newAttendance);

      expect(mockGetUser).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith('attendance');
      expect(chain.insert).toHaveBeenCalledWith({
        ...newAttendance,
        user_id: 'user-1',
      });
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(createdRecord);
    });

    it('should throw when user is not authenticated', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(
        attendanceService.create({
          subject_id: 'sub-1',
          date: '2024-01-15',
          status: 'present',
          notes: null,
        })
      ).rejects.toThrow('User not authenticated');
    });
  });

  describe('delete', () => {
    it('should delete an attendance record by id', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: null });
      mockFrom.mockReturnValue(chain);

      await attendanceService.delete('att-1');

      expect(mockFrom).toHaveBeenCalledWith('attendance');
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith('id', 'att-1');
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: { message: 'Delete failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(attendanceService.delete('att-1')).rejects.toEqual({
        message: 'Delete failed',
      });
    });
  });

  describe('calculateStats', () => {
    it('should calculate stats for mixed attendance records', () => {
      const records: Attendance[] = [
        { id: '1', user_id: 'u1', subject_id: 's1', date: '2024-01-01', status: 'present', notes: null, created_at: '' },
        { id: '2', user_id: 'u1', subject_id: 's1', date: '2024-01-02', status: 'present', notes: null, created_at: '' },
        { id: '3', user_id: 'u1', subject_id: 's1', date: '2024-01-03', status: 'absent', notes: null, created_at: '' },
        { id: '4', user_id: 'u1', subject_id: 's1', date: '2024-01-04', status: 'late', notes: null, created_at: '' },
        { id: '5', user_id: 'u1', subject_id: 's1', date: '2024-01-05', status: 'excused', notes: null, created_at: '' },
      ];

      const stats = attendanceService.calculateStats(records);

      expect(stats.total).toBe(5);
      expect(stats.present).toBe(2);
      expect(stats.absent).toBe(1);
      expect(stats.late).toBe(1);
      expect(stats.excused).toBe(1);
      // attendanceRate = (present + late) / (total - excused) = (2 + 1) / (5 - 1) = 3/4 = 75%
      expect(stats.attendanceRate).toBe(75);
    });

    it('should return 100% attendance rate for empty records', () => {
      const stats = attendanceService.calculateStats([]);

      expect(stats.total).toBe(0);
      expect(stats.present).toBe(0);
      expect(stats.absent).toBe(0);
      expect(stats.late).toBe(0);
      expect(stats.excused).toBe(0);
      expect(stats.attendanceRate).toBe(100);
    });

    it('should return 100% when all records are excused', () => {
      const records: Attendance[] = [
        { id: '1', user_id: 'u1', subject_id: 's1', date: '2024-01-01', status: 'excused', notes: null, created_at: '' },
        { id: '2', user_id: 'u1', subject_id: 's1', date: '2024-01-02', status: 'excused', notes: null, created_at: '' },
      ];

      const stats = attendanceService.calculateStats(records);

      expect(stats.total).toBe(2);
      expect(stats.excused).toBe(2);
      // validTotal = 2 - 2 = 0, so attendanceRate defaults to 100
      expect(stats.attendanceRate).toBe(100);
    });

    it('should calculate 100% when all non-excused are present', () => {
      const records: Attendance[] = [
        { id: '1', user_id: 'u1', subject_id: 's1', date: '2024-01-01', status: 'present', notes: null, created_at: '' },
        { id: '2', user_id: 'u1', subject_id: 's1', date: '2024-01-02', status: 'present', notes: null, created_at: '' },
        { id: '3', user_id: 'u1', subject_id: 's1', date: '2024-01-03', status: 'present', notes: null, created_at: '' },
      ];

      const stats = attendanceService.calculateStats(records);

      expect(stats.total).toBe(3);
      expect(stats.present).toBe(3);
      expect(stats.attendanceRate).toBe(100);
    });

    it('should calculate 0% when all non-excused are absent', () => {
      const records: Attendance[] = [
        { id: '1', user_id: 'u1', subject_id: 's1', date: '2024-01-01', status: 'absent', notes: null, created_at: '' },
        { id: '2', user_id: 'u1', subject_id: 's1', date: '2024-01-02', status: 'absent', notes: null, created_at: '' },
      ];

      const stats = attendanceService.calculateStats(records);

      expect(stats.total).toBe(2);
      expect(stats.absent).toBe(2);
      // attendanceRate = (0 + 0) / (2 - 0) = 0%
      expect(stats.attendanceRate).toBe(0);
    });
  });
});
