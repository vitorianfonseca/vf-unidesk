import { describe, it, expect, vi, beforeEach } from 'vitest';
import { examsService } from './exams.service';
import { supabase } from '@/integrations/supabase/client';
import type { Exam } from '@/types/subjects';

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

const mockExam: Exam = {
  id: 'exam-1',
  user_id: 'user-1',
  subject_id: 'sub-1',
  title: 'Midterm Exam',
  date: '2025-06-15T10:00:00Z',
  duration: 120,
  room: 'A101',
  type: 'normal',
  notes: 'Bring calculator',
  is_completed: false,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('examsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all exams ordered by date ascending', async () => {
      const exams = [mockExam];
      const mockOrder = vi.fn().mockResolvedValue({ data: exams, error: null });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await examsService.getAll();

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockOrder).toHaveBeenCalledWith('date', { ascending: true });
      expect(result).toEqual(exams);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Database error', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(examsService.getAll()).rejects.toEqual(dbError);
    });
  });

  describe('getBySubject', () => {
    it('should return exams for a specific subject', async () => {
      const exams = [mockExam];
      const mockOrder = vi.fn().mockResolvedValue({ data: exams, error: null });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await examsService.getBySubject('sub-1');

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(mockOrder).toHaveBeenCalledWith('date', { ascending: true });
      expect(result).toEqual(exams);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Query failed', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(examsService.getBySubject('sub-1')).rejects.toEqual(dbError);
    });
  });

  describe('getUpcoming', () => {
    it('should return upcoming non-completed exams', async () => {
      const upcomingExams = [mockExam];
      const mockOrder = vi.fn().mockResolvedValue({ data: upcomingExams, error: null });
      const mockGte = vi.fn().mockReturnValue({ order: mockOrder });
      const mockEq = vi.fn().mockReturnValue({ gte: mockGte });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await examsService.getUpcoming();

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('is_completed', false);
      expect(mockGte).toHaveBeenCalledWith('date', expect.any(String));
      expect(mockOrder).toHaveBeenCalledWith('date', { ascending: true });
      expect(result).toEqual(upcomingExams);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Query failed', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockGte = vi.fn().mockReturnValue({ order: mockOrder });
      const mockEq = vi.fn().mockReturnValue({ gte: mockGte });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(examsService.getUpcoming()).rejects.toEqual(dbError);
    });
  });

  describe('getById', () => {
    it('should return an exam by id', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: mockExam, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await examsService.getById('exam-1');

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('id', 'exam-1');
      expect(result).toEqual(mockExam);
    });

    it('should return null and not throw for PGRST116 error (not found)', async () => {
      const notFoundError = { message: 'Not found', code: 'PGRST116' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: notFoundError });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await examsService.getById('nonexistent');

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

      await expect(examsService.getById('exam-1')).rejects.toEqual(dbError);
    });
  });

  describe('create', () => {
    it('should create an exam with the authenticated user id', async () => {
      const newExam = {
        subject_id: 'sub-1',
        title: 'Final Exam',
        date: '2025-07-15T14:00:00Z',
        duration: 180,
        room: 'B202',
        type: 'normal' as const,
        notes: null,
        is_completed: false,
      };
      const createdExam = {
        ...newExam,
        id: 'exam-2',
        user_id: 'user-1',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: { id: 'user-1' } },
        error: null,
      } as any);

      const mockSingle = vi.fn().mockResolvedValue({ data: createdExam, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      const result = await examsService.create(newExam);

      expect(supabase.auth.getUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockInsert).toHaveBeenCalledWith({ ...newExam, user_id: 'user-1' });
      expect(result).toEqual(createdExam);
    });

    it('should throw when user is not authenticated', async () => {
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: null,
      } as any);

      await expect(
        examsService.create({ title: 'Test' } as any)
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
        examsService.create({ title: 'Test' } as any)
      ).rejects.toEqual(dbError);
    });
  });

  describe('update', () => {
    it('should update an exam and return the updated data', async () => {
      const updates = { title: 'Updated Exam', room: 'C303' };
      const updatedExam = { ...mockExam, ...updates };

      const mockSingle = vi.fn().mockResolvedValue({ data: updatedExam, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await examsService.update('exam-1', updates);

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockUpdate).toHaveBeenCalledWith(updates);
      expect(mockEq).toHaveBeenCalledWith('id', 'exam-1');
      expect(result).toEqual(updatedExam);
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

      await expect(examsService.update('exam-1', { title: 'Fail' })).rejects.toEqual(dbError);
    });
  });

  describe('markCompleted', () => {
    it('should mark an exam as completed', async () => {
      const completedExam = { ...mockExam, is_completed: true };

      const mockSingle = vi.fn().mockResolvedValue({ data: completedExam, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await examsService.markCompleted('exam-1');

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockUpdate).toHaveBeenCalledWith({ is_completed: true });
      expect(mockEq).toHaveBeenCalledWith('id', 'exam-1');
      expect(result).toEqual(completedExam);
    });

    it('should mark an exam as completed even when grade is passed (grade is not stored in update)', async () => {
      const completedExam = { ...mockExam, is_completed: true };

      const mockSingle = vi.fn().mockResolvedValue({ data: completedExam, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await examsService.markCompleted('exam-1', 18);

      expect(supabase.from).toHaveBeenCalledWith('exams');
      // The actual implementation only sets is_completed: true,
      // the grade parameter is not included in the update
      expect(mockUpdate).toHaveBeenCalledWith({ is_completed: true });
      expect(result).toEqual(completedExam);
    });

    it('should throw an error when markCompleted fails', async () => {
      const dbError = { message: 'Update failed', code: '500' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      await expect(examsService.markCompleted('exam-1')).rejects.toEqual(dbError);
    });
  });

  describe('delete', () => {
    it('should delete an exam by id', async () => {
      const mockEq = vi.fn().mockResolvedValue({ error: null });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await examsService.delete('exam-1');

      expect(supabase.from).toHaveBeenCalledWith('exams');
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith('id', 'exam-1');
    });

    it('should throw an error when delete fails', async () => {
      const dbError = { message: 'Delete failed', code: '500' };
      const mockEq = vi.fn().mockResolvedValue({ error: dbError });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await expect(examsService.delete('exam-1')).rejects.toEqual(dbError);
    });
  });

  describe('subscribeToChanges', () => {
    it('should set up a real-time subscription', () => {
      const callback = vi.fn();
      const mockSubscribe = vi.fn();
      const mockOn = vi.fn().mockReturnValue({ subscribe: mockSubscribe });
      vi.mocked(supabase.channel).mockReturnValue({ on: mockOn, subscribe: mockSubscribe } as any);

      examsService.subscribeToChanges('user-1', callback);

      expect(supabase.channel).toHaveBeenCalledWith('exams-changes');
      expect(mockOn).toHaveBeenCalledWith(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'exams', filter: 'user_id=eq.user-1' },
        callback
      );
      expect(mockSubscribe).toHaveBeenCalled();
    });
  });
});
