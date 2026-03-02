import { describe, it, expect, vi, beforeEach } from 'vitest';
import { subjectsService } from './subjects.service';
import { supabase } from '@/integrations/supabase/client';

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

const mockSubject = {
  id: 'sub-1',
  user_id: 'user-1',
  name: 'Mathematics',
  abbreviation: 'MAT',
  code: 'MAT101',
  credits: 6,
  color: '#FF0000',
  semester: 1,
  academic_year: '2025/2026',
  professor: 'Dr. Smith',
  room: 'A101',
  schedule: null,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('subjectsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all subjects ordered by created_at descending', async () => {
      const subjects = [mockSubject];
      const mockOrder = vi.fn().mockResolvedValue({ data: subjects, error: null });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getAll();

      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: false });
      expect(result).toEqual(subjects);
    });

    it('should return empty array when data is null', async () => {
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: null });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getAll();

      expect(result).toEqual([]);
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Database error', code: '500' };
      const mockOrder = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockSelect = vi.fn().mockReturnValue({ order: mockOrder });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(subjectsService.getAll()).rejects.toEqual(dbError);
    });
  });

  describe('getById', () => {
    it('should return a subject by id', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: mockSubject, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getById('sub-1');

      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEq).toHaveBeenCalledWith('id', 'sub-1');
      expect(mockSingle).toHaveBeenCalled();
      expect(result).toEqual(mockSubject);
    });

    it('should return null when subject is not found', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getById('nonexistent');

      expect(result).toBeNull();
    });

    it('should throw an error when the query fails', async () => {
      const dbError = { message: 'Not found', code: '404' };
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: dbError });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      await expect(subjectsService.getById('sub-1')).rejects.toEqual(dbError);
    });
  });

  describe('getByCode', () => {
    it('should return a subject by code', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: mockSubject, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getByCode('MAT101');

      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockEq).toHaveBeenCalledWith('code', 'MAT101');
      expect(result).toEqual(mockSubject);
    });

    it('should return null when no subject matches the code', async () => {
      const mockSingle = vi.fn().mockResolvedValue({ data: null, error: null });
      const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
      const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        select: mockSelect,
      } as any);

      const result = await subjectsService.getByCode('NONEXISTENT');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a subject with the authenticated user id', async () => {
      const newSubject = {
        name: 'Physics',
        abbreviation: 'PHY',
        code: 'PHY101',
        credits: 5,
        color: '#0000FF',
        semester: 1,
        academic_year: '2025/2026',
        professor: 'Dr. Jones',
        room: 'B202',
        schedule: null,
      };
      const createdSubject = { ...newSubject, id: 'sub-2', user_id: 'user-1', created_at: '2025-01-01T00:00:00Z', updated_at: '2025-01-01T00:00:00Z' };

      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: { id: 'user-1' } },
        error: null,
      } as any);

      // First call: uniqueSlug check — no existing slug found
      const mockMaybeSingle = vi.fn().mockResolvedValue({ data: null });
      const mockSlugChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        neq: vi.fn().mockReturnThis(),
        maybeSingle: mockMaybeSingle,
      };

      // Second call: actual insert
      const mockSingle = vi.fn().mockResolvedValue({ data: createdSubject, error: null });
      const mockInsertSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockInsert = vi.fn().mockReturnValue({ select: mockInsertSelect });
      const mockInsertChain = { insert: mockInsert };

      vi.mocked(supabase.from)
        .mockReturnValueOnce(mockSlugChain as any)
        .mockReturnValueOnce(mockInsertChain as any);

      const result = await subjectsService.create(newSubject);

      expect(supabase.auth.getUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockInsert).toHaveBeenCalledWith([
        expect.objectContaining({ ...newSubject, user_id: 'user-1', slug: expect.any(String) }),
      ]);
      expect(result).toEqual(createdSubject);
    });

    it('should throw when user is not authenticated', async () => {
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: null,
      } as any);

      await expect(
        subjectsService.create({ name: 'Test' } as any)
      ).rejects.toThrow('Usuário não autenticado');
    });

    it('should throw when auth returns an error', async () => {
      const authError = new Error('Auth failed');
      vi.mocked(supabase.auth.getUser).mockResolvedValue({
        data: { user: null },
        error: authError,
      } as any);

      await expect(
        subjectsService.create({ name: 'Test' } as any)
      ).rejects.toEqual(authError);
    });
  });

  describe('update', () => {
    it('should update a subject and return the updated data', async () => {
      const updates = { name: 'Advanced Mathematics' };
      const updatedSubject = { ...mockSubject, ...updates };

      const mockSingle = vi.fn().mockResolvedValue({ data: updatedSubject, error: null });
      const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
      const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
      const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        update: mockUpdate,
      } as any);

      const result = await subjectsService.update('sub-1', updates);

      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockUpdate).toHaveBeenCalledWith(updates);
      expect(mockEq).toHaveBeenCalledWith('id', 'sub-1');
      expect(result).toEqual(updatedSubject);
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

      await expect(subjectsService.update('sub-1', { name: 'Fail' })).rejects.toEqual(dbError);
    });
  });

  describe('delete', () => {
    it('should delete a subject by id', async () => {
      const mockEq = vi.fn().mockResolvedValue({ error: null });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await subjectsService.delete('sub-1');

      expect(supabase.from).toHaveBeenCalledWith('subjects');
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith('id', 'sub-1');
    });

    it('should throw an error when delete fails', async () => {
      const dbError = { message: 'Delete failed', code: '500' };
      const mockEq = vi.fn().mockResolvedValue({ error: dbError });
      const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
      vi.mocked(supabase.from).mockReturnValue({
        delete: mockDelete,
      } as any);

      await expect(subjectsService.delete('sub-1')).rejects.toEqual(dbError);
    });
  });

  describe('subscribeToChanges', () => {
    it('should set up a real-time subscription', () => {
      const callback = vi.fn();
      const mockSubscribe = vi.fn();
      const mockOn = vi.fn().mockReturnValue({ subscribe: mockSubscribe });
      vi.mocked(supabase.channel).mockReturnValue({ on: mockOn, subscribe: mockSubscribe } as any);

      subjectsService.subscribeToChanges('user-1', callback);

      expect(supabase.channel).toHaveBeenCalledWith('public:subjects');
      expect(mockOn).toHaveBeenCalledWith(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'subjects', filter: 'user_id=eq.user-1' },
        callback
      );
      expect(mockSubscribe).toHaveBeenCalled();
    });
  });
});
