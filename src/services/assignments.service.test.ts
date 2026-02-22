import { describe, it, expect, vi, beforeEach } from 'vitest';
import { assignmentsService } from './assignments.service';
import { supabase } from '@/integrations/supabase/client';
import type { Assignment } from '@/types/subjects';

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

const mockAssignment: Assignment = {
  id: 'assign-1',
  user_id: 'user-1',
  subject_id: 'sub-1',
  title: 'Research Paper',
  description: 'Write a 10-page research paper',
  due_date: '2025-06-30T23:59:00Z',
  priority: 'high',
  status: 'pending',
  grade: null,
  max_grade: null,
  type: 'paper',
  is_completed: false,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('assignmentsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all assignments ordered by due_date ascending', async () => {
      const assignments = [mockAssignment];
      const mockOrder = vi.fn().mockResolvedValue({ data: assignments, error: null });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await assignmentsService.getAll();

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockOrder).toHaveBeenCalledWith('due_date', { ascending: true });
      expect(result).toEqual(assignments);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Database error', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(assignmentsService.getAll()).rejects.toEqual(dbError);
    });
  });

  describe('getBySubject', () => {
    it('should return assignments for a specific subject', async () => {
      const assignments = [mockAssignment];
      const mockOrder = vi.fn().mockResolvedValue({ data: assignments, error: null });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await assignmentsService.getBySubject('sub-1');

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(mockOrder).toHaveBeenCalledWith('due_date', { ascending: true });
      expect(result).toEqual(assignments);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Query failed', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(assignmentsService.getBySubject('sub-1')).rejects.toEqual(dbError);
    });
  });

  describe('getPending', () => {
    it('should return non-completed assignments ordered by due_date ascending', async () => {
      const pendingAssignments = [mockAssignment];
      const mockOrder = vi.fn().mockResolvedValue({ data: pendingAssignments, error: null });
      const mockNeq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ neq: mockNeq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await assignmentsService.getPending();

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockNeq).toHaveBeenCalledWith('status', 'completed');
      expect(mockOrder).toHaveBeenCalledWith('due_date', { ascending: true });
      expect(result).toEqual(pendingAssignments);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Query failed', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockNeq = vi.fn().mockReturnValue({ order: mockOrder });
      const mockSelect = vi.fn().mockReturnValue({ neq: mockNeq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(assignmentsService.getPending()).rejects.toEqual(dbError);
    });
  });

  describe('getById', () => {
    it('should return an assignment by id', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: mockAssignment, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await assignmentsService.getById('assign-1');

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('id', 'assign-1');
      expect(result).toEqual(mockAssignment);
    });

    it('should return null and not throw for PGRST116 error (not found)', async () => {
      const notFoundError = { message: 'Not found', code: 'PGRST116' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: notFoundError });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await assignmentsService.getById('nonexistent');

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

      await expect(assignmentsService.getById('assign-1')).rejects.toEqual(dbError);
    });
  });

  describe('create', () => {
    it('should create an assignment with the authenticated user id', async () => {
      const newAssignment = {
        subject_id: 'sub-1',
        title: 'Lab Report',
        description: 'Write up the lab results',
        due_date: '2025-07-15T23:59:00Z',
        priority: 'medium' as const,
        status: 'pending' as const,
        grade: null,
        max_grade: null,
        type: 'report',
        is_completed: false,
      };
      const createdAssignment = {
        ...newAssignment,
        id: 'assign-2',
        user_id: 'user-1',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
      };

      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: { id: 'user-1' } },
        error: null,
      } as any);

      const mockSingle = vi.fn().mockResolvedValue({ data: createdAssignment, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
      vi.mocked(supabase.from).mockReturnValue({
        insert: mockInsert,
      } as any);

      const result = await assignmentsService.create(newAssignment);

      expect(supabase.auth.getUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockInsert).toHaveBeenCalledWith({ ...newAssignment, user_id: 'user-1' });
      expect(result).toEqual(createdAssignment);
    });

    it('should throw when user is not authenticated', async () => {
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: null,
      } as any);

      await expect(
        assignmentsService.create({ title: 'Test' } as any)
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
        assignmentsService.create({ title: 'Test' } as any)
      ).rejects.toEqual(dbError);
    });
  });

  describe('update', () => {
    it('should update an assignment and return the updated data', async () => {
      const updates = { title: 'Updated Report', priority: 'low' as const };
      const updatedAssignment = { ...mockAssignment, ...updates };

      const mockSingle = vi.fn().mockResolvedValue({ data: updatedAssignment, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await assignmentsService.update('assign-1', updates);

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockUpdate).toHaveBeenCalledWith(updates);
      expect(mockEq).toHaveBeenCalledWith('id', 'assign-1');
      expect(result).toEqual(updatedAssignment);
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

      await expect(assignmentsService.update('assign-1', { title: 'Fail' })).rejects.toEqual(dbError);
    });
  });

  describe('updateStatus', () => {
    it('should update assignment status to completed', async () => {
      const completedAssignment = { ...mockAssignment, status: 'completed' as const };

      const mockSingle = vi.fn().mockResolvedValue({ data: completedAssignment, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await assignmentsService.updateStatus('assign-1', 'completed');

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockUpdate).toHaveBeenCalledWith({ status: 'completed' });
      expect(mockEq).toHaveBeenCalledWith('id', 'assign-1');
      expect(result).toEqual(completedAssignment);
    });

    it('should update assignment status to in_progress', async () => {
      const inProgressAssignment = { ...mockAssignment, status: 'in_progress' as const };

      const mockSingle = vi.fn().mockResolvedValue({ data: inProgressAssignment, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await assignmentsService.updateStatus('assign-1', 'in_progress');

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockUpdate).toHaveBeenCalledWith({ status: 'in_progress' });
      expect(result).toEqual(inProgressAssignment);
    });

    it('should throw an error when updateStatus fails', async () => {
      const dbError = { message: 'Update failed', code: '500' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      await expect(assignmentsService.updateStatus('assign-1', 'completed')).rejects.toEqual(dbError);
    });
  });

  describe('delete', () => {
    it('should delete an assignment by id', async () => {
      const mockEq = vi.fn().mockResolvedValue({ error: null });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await assignmentsService.delete('assign-1');

      expect(supabase.from).toHaveBeenCalledWith('assignments');
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith('id', 'assign-1');
    });

    it('should throw an error when delete fails', async () => {
      const dbError = { message: 'Delete failed', code: '500' };
      const mockEq = vi.fn().mockResolvedValue({ error: dbError });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await expect(assignmentsService.delete('assign-1')).rejects.toEqual(dbError);
    });
  });

  describe('subscribeToChanges', () => {
    it('should set up a real-time subscription', () => {
      const callback = vi.fn();
      const mockSubscribe = vi.fn();
      const mockOn = vi.fn().mockReturnValue({ subscribe: mockSubscribe });
      vi.mocked(supabase.channel).mockReturnValue({ on: mockOn, subscribe: mockSubscribe } as any);

      assignmentsService.subscribeToChanges('user-1', callback);

      expect(supabase.channel).toHaveBeenCalledWith('assignments-changes');
      expect(mockOn).toHaveBeenCalledWith(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'assignments', filter: 'user_id=eq.user-1' },
        callback
      );
      expect(mockSubscribe).toHaveBeenCalled();
    });
  });
});
