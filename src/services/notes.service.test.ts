import { describe, it, expect, vi, beforeEach } from 'vitest';
import { notesService } from './notes.service';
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
    is: vi.fn().mockReturnThis(),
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

describe('notesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all notes ordered by updated_at descending', async () => {
      const mockNotes = [
        { id: '1', title: 'Note 1', updated_at: '2024-01-02' },
        { id: '2', title: 'Note 2', updated_at: '2024-01-01' },
      ];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockNotes, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.getAll();

      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.order).toHaveBeenCalledWith('updated_at', { ascending: false });
      expect(result).toEqual(mockNotes);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: null, error: { message: 'DB error' } });
      mockFrom.mockReturnValue(chain);

      await expect(notesService.getAll()).rejects.toEqual({ message: 'DB error' });
    });
  });

  describe('getBySubject', () => {
    it('should return notes filtered by subject_id', async () => {
      const mockNotes = [{ id: '1', title: 'Note A', subject_id: 'sub-1' }];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockNotes, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.getBySubject('sub-1');

      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.eq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(chain.is).toHaveBeenCalledWith('deleted_at', null);
      expect(chain.order).toHaveBeenCalledWith('title');
      expect(result).toEqual(mockNotes);
    });
  });

  describe('getById', () => {
    it('should return a single note by id', async () => {
      const mockNote = { id: 'note-1', title: 'My Note' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: mockNote, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.getById('note-1');

      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.eq).toHaveBeenCalledWith('id', 'note-1');
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(mockNote);
    });

    it('should return null when note not found (PGRST116)', async () => {
      const chain = createMockChain();
      chain.single.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116', message: 'Not found' },
      });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.getById('nonexistent');
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a note with the authenticated user id', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const newNote = { title: 'New Note', subject_id: 'sub-1', content: null };
      const createdNote = { id: 'note-1', ...newNote, user_id: 'user-1' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: createdNote, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.create(newNote as any);

      expect(mockGetUser).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.insert).toHaveBeenCalledWith({
        ...newNote,
        user_id: 'user-1',
      });
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(createdNote);
    });

    it('should throw when user is not authenticated', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(notesService.create({ title: 'Test' } as any)).rejects.toThrow(
        'User not authenticated'
      );
    });
  });

  describe('update', () => {
    it('should update a note and return the updated data', async () => {
      const updatedNote = { id: 'note-1', title: 'Updated Title' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: updatedNote, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.update('note-1', { title: 'Updated Title' });

      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.update).toHaveBeenCalledWith({ title: 'Updated Title' });
      expect(chain.eq).toHaveBeenCalledWith('id', 'note-1');
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(updatedNote);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: null, error: { message: 'Update failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(notesService.update('note-1', { title: 'X' })).rejects.toEqual({
        message: 'Update failed',
      });
    });
  });

  describe('delete', () => {
    it('should soft-delete a note by id (update deleted_at)', async () => {
      const mockUser = { id: 'user-1' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const chain = createMockChain();
      // Service calls .update().eq('id', ...).eq('user_id', ...) — two chained eq calls.
      // First eq must return chain, second eq resolves.
      chain.eq.mockReturnValueOnce(chain).mockResolvedValueOnce({ data: null, error: null });
      mockFrom.mockReturnValue(chain);

      await notesService.delete('note-1');

      expect(mockGetUser).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.update).toHaveBeenCalledWith(expect.objectContaining({ deleted_at: expect.any(String) }));
      expect(chain.eq).toHaveBeenCalledWith('id', 'note-1');
      expect(chain.eq).toHaveBeenCalledWith('user_id', 'user-1');
    });

    it('should throw when user is not authenticated', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(notesService.delete('note-1')).rejects.toThrow('User not authenticated');
    });

    it('should throw on error', async () => {
      const mockUser = { id: 'user-1' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const chain = createMockChain();
      // First eq returns chain, second eq resolves with error.
      chain.eq.mockReturnValueOnce(chain).mockResolvedValueOnce({ data: null, error: { message: 'Delete failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(notesService.delete('note-1')).rejects.toEqual({
        message: 'Delete failed',
      });
    });
  });

  describe('search', () => {
    it('should search notes by title with ilike', async () => {
      const mockNotes = [{ id: '1', title: 'Meeting Notes' }];

      const chain = createMockChain();
      chain.ilike.mockResolvedValue({ data: mockNotes, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await notesService.search('sub-1', 'meeting');

      expect(mockFrom).toHaveBeenCalledWith('notes');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.eq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(chain.ilike).toHaveBeenCalledWith('title', '%meeting%');
      expect(result).toEqual(mockNotes);
    });
  });
});
