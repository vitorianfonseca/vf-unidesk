import { describe, it, expect, vi, beforeEach } from 'vitest';
import { gradesService } from './grades.service';
import { supabase } from '@/integrations/supabase/client';
import type { Grade } from '@/types/subjects';

vi.mock('@/integrations/supabase/client', () => {
  const mockChain = {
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
  return {
    supabase: {
      from: vi.fn(() => ({ ...mockChain })),
      auth: {
        getUser: vi.fn(),
      },
      channel: vi.fn(() => ({
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn(),
      })),
    },
  };
});

const mockGrade: Grade = {
  id: 'grade-1',
  user_id: 'user-1',
  subject_id: 'sub-1',
  name: 'Midterm Exam',
  grade: 16,
  max_grade: 20,
  weight: 0.4,
  date: '2025-03-15',
  notes: 'Good performance',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('gradesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all grades ordered by date descending', async () => {
      const grades = [mockGrade];
      const mockOrder = vi.fn().mockResolvedValue({ data: grades, error: null });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await gradesService.getAll();

      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockOrder).toHaveBeenCalledWith('date', { ascending: false });
      expect(result).toEqual(grades);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Database error', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(gradesService.getAll()).rejects.toEqual(dbError);
    });
  });

  describe('getBySubject', () => {
    it('should return grades for a specific subject', async () => {
      const grades = [mockGrade];
      const mockOrder = vi.fn().mockResolvedValue({ data: grades, error: null });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await gradesService.getBySubject('sub-1');

      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(mockOrder).toHaveBeenCalledWith('date', { ascending: false });
      expect(result).toEqual(grades);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Query failed', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(gradesService.getBySubject('sub-1')).rejects.toEqual(dbError);
    });
  });

  describe('getById', () => {
    it('should return a grade by id', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: mockGrade, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await gradesService.getById('grade-1');

      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('id', 'grade-1');
      expect(result).toEqual(mockGrade);
    });

    it('should return null and not throw for PGRST116 error (not found)', async () => {
      const notFoundError = { message: 'Not found', code: 'PGRST116' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: notFoundError });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await gradesService.getById('nonexistent');

      expect(result).toBeNull();
    });

    it('should throw for non-PGRST116 errors', async () => {
      const dbError = { message: 'Server error', code: '500' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(gradesService.getById('grade-1')).rejects.toEqual(dbError);
    });
  });

  describe('create', () => {
    it('should create a grade with the authenticated user id', async () => {
      const newGrade = {
        subject_id: 'sub-1',
        name: 'Final Exam',
        grade: 18,
        max_grade: 20,
        weight: 0.6,
        date: '2025-06-15',
        notes: null,
      };
      const createdGrade = {
        ...newGrade,
        id: 'grade-2',
        user_id: 'user-1',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: { id: 'user-1' } },
        error: null,
      } as any);

      const mockSingle = vi.fn().mockResolvedValue({ data: createdGrade, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      const result = await gradesService.create(newGrade as any);

      expect(supabase.auth.getUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockInsert).toHaveBeenCalledWith({ ...newGrade, user_id: 'user-1' });
      expect(result).toEqual(createdGrade);
    });

    it('should throw when user is not authenticated', async () => {
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: null,
      } as any);

      await expect(
        gradesService.create({ name: 'Test', grade: 10 } as any)
      ).rejects.toThrow('User not authenticated');
    });

    it('should throw when insert fails', async () => {
      const dbError = { message: 'Insert failed', code: '500' };

      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: { id: 'user-1' } },
        error: null,
      } as any);

      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      await expect(
        gradesService.create({ name: 'Test', grade: 10 } as any)
      ).rejects.toEqual(dbError);
    });
  });

  describe('update', () => {
    it('should update a grade and return the updated data', async () => {
      const updates = { grade: 19 };
      const updatedGrade = { ...mockGrade, ...updates };

      const mockSingle = vi.fn().mockResolvedValue({ data: updatedGrade, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await gradesService.update('grade-1', updates);

      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockUpdate).toHaveBeenCalledWith(updates);
      expect(mockEq).toHaveBeenCalledWith('id', 'grade-1');
      expect(result).toEqual(updatedGrade);
    });

    it('should throw an error when update fails', async () => {
      const dbError = { message: 'Update failed', code: '500' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      await expect(gradesService.update('grade-1', { grade: 5 })).rejects.toEqual(dbError);
    });
  });

  describe('delete', () => {
    it('should delete a grade by id', async () => {
      const mockEq = vi.fn().mockResolvedValue({ error: null });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await gradesService.delete('grade-1');

      expect(supabase.from).toHaveBeenCalledWith('grades');
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith('id', 'grade-1');
    });

    it('should throw an error when delete fails', async () => {
      const dbError = { message: 'Delete failed', code: '500' };
      const mockEq = vi.fn().mockResolvedValue({ error: dbError });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await expect(gradesService.delete('grade-1')).rejects.toEqual(dbError);
    });
  });

  describe('calculateWeightedAverage', () => {
    it('should return null for an empty array', () => {
      const result = gradesService.calculateWeightedAverage([]);
      expect(result).toBeNull();
    });

    it('should calculate average for a single grade on a 20-point scale', () => {
      const grades: Grade[] = [
        {
          ...mockGrade,
          grade: 16,
          max_grade: 20,
          weight: 1,
        },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // (16/20)*20 * 1 / 1 = 16
      expect(result).toBe(16);
    });

    it('should calculate weighted average for multiple grades', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 16, max_grade: 20, weight: 0.4 },
        { ...mockGrade, id: 'g2', grade: 18, max_grade: 20, weight: 0.6 },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // (16*0.4 + 18*0.6) / (0.4+0.6) = (6.4 + 10.8) / 1.0 = 17.2
      expect(result).toBe(17.2);
    });

    it('should normalize grades to a 0-20 scale when max_grade differs', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 90, max_grade: 100, weight: 1 },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // (90/100)*20 = 18
      expect(result).toBe(18);
    });

    it('should handle grades with different max_grade values and weights', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 90, max_grade: 100, weight: 2 },
        { ...mockGrade, id: 'g2', grade: 15, max_grade: 20, weight: 3 },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // Normalized: (90/100)*20 = 18, (15/20)*20 = 15
      // Weighted sum: 18*2 + 15*3 = 36 + 45 = 81
      // Total weight: 2 + 3 = 5
      // Average: 81/5 = 16.2
      expect(result).toBe(16.2);
    });

    it('should default max_grade to 20 when it is null', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 14, max_grade: null, weight: 1 },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // (14/20)*20 = 14
      expect(result).toBe(14);
    });

    it('should default weight to 1 when it is null', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 16, max_grade: 20, weight: null },
        { ...mockGrade, id: 'g2', grade: 14, max_grade: 20, weight: null },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // Both weight=1: (16*1 + 14*1) / (1+1) = 30/2 = 15
      expect(result).toBe(15);
    });

    it('should round to 2 decimal places', () => {
      const grades: Grade[] = [
        { ...mockGrade, id: 'g1', grade: 17, max_grade: 20, weight: 1 },
        { ...mockGrade, id: 'g2', grade: 13, max_grade: 20, weight: 2 },
      ];

      const result = gradesService.calculateWeightedAverage(grades);

      // (17*1 + 13*2) / (1+2) = (17+26)/3 = 43/3 = 14.333...
      expect(result).toBe(14.33);
    });
  });

  describe('subscribeToChanges', () => {
    it('should set up a real-time subscription', () => {
      const callback = vi.fn();
      const mockSubscribe = vi.fn();
      const mockOn = vi.fn().mockReturnValue({ subscribe: mockSubscribe });
      vi.mocked(supabase.channel).mockReturnValue({ on: mockOn, subscribe: mockSubscribe } as any);

      gradesService.subscribeToChanges('user-1', callback);

      expect(supabase.channel).toHaveBeenCalledWith('grades-changes');
      expect(mockOn).toHaveBeenCalledWith(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'grades', filter: 'user_id=eq.user-1' },
        callback
      );
      expect(mockSubscribe).toHaveBeenCalled();
    });
  });
});
