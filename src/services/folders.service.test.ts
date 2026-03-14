import { describe, it, expect, vi, beforeEach } from 'vitest';
import { foldersService } from './folders.service';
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

describe('foldersService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getBySubject', () => {
    it('should return folders for a subject ordered by created_at', async () => {
      const mockFolders = [
        { id: 'f1', name: 'Alpha', subject_id: 'sub-1' },
        { id: 'f2', name: 'Beta', subject_id: 'sub-1' },
      ];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockFolders, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await foldersService.getBySubject('sub-1');

      expect(mockFrom).toHaveBeenCalledWith('folders');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.eq).toHaveBeenCalledWith('subject_id', 'sub-1');
      expect(chain.order).toHaveBeenCalledWith('created_at');
      expect(result).toEqual(mockFolders);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: null, error: { message: 'DB error' } });
      mockFrom.mockReturnValue(chain);

      await expect(foldersService.getBySubject('sub-1')).rejects.toEqual({
        message: 'DB error',
      });
    });
  });

  describe('create', () => {
    it('should create a folder with the authenticated user id', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const newFolder = { name: 'New Folder', subject_id: 'sub-1', parent_id: null };
      const createdFolder = { id: 'f1', ...newFolder, user_id: 'user-1' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: createdFolder, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await foldersService.create(newFolder as any);

      expect(mockGetUser).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith('folders');
      expect(chain.insert).toHaveBeenCalledWith({
        ...newFolder,
        user_id: 'user-1',
      });
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(createdFolder);
    });

    it('should throw when user is not authenticated', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(
        foldersService.create({ name: 'Test', subject_id: 'sub-1', parent_id: null } as any)
      ).rejects.toThrow('User not authenticated');
    });
  });

  describe('update', () => {
    it('should update a folder and return the updated data', async () => {
      const updatedFolder = { id: 'f1', name: 'Renamed Folder' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: updatedFolder, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await foldersService.update('f1', { name: 'Renamed Folder' });

      expect(mockFrom).toHaveBeenCalledWith('folders');
      expect(chain.update).toHaveBeenCalledWith({ name: 'Renamed Folder' });
      expect(chain.eq).toHaveBeenCalledWith('id', 'f1');
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(updatedFolder);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: null, error: { message: 'Update failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(foldersService.update('f1', { name: 'X' })).rejects.toEqual({
        message: 'Update failed',
      });
    });
  });

  describe('delete', () => {
    it('should delete a folder by id', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: null });
      mockFrom.mockReturnValue(chain);

      await foldersService.delete('f1');

      expect(mockFrom).toHaveBeenCalledWith('folders');
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith('id', 'f1');
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: { message: 'Delete failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(foldersService.delete('f1')).rejects.toEqual({
        message: 'Delete failed',
      });
    });
  });

  describe('move', () => {
    it('should move a folder to a new parent', async () => {
      const movedFolder = { id: 'f1', name: 'Folder', parent_id: 'parent-1' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: movedFolder, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await foldersService.move('f1', 'parent-1');

      expect(mockFrom).toHaveBeenCalledWith('folders');
      expect(chain.update).toHaveBeenCalledWith({ parent_id: 'parent-1' });
      expect(chain.eq).toHaveBeenCalledWith('id', 'f1');
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(movedFolder);
    });

    it('should move a folder to root (null parent)', async () => {
      const movedFolder = { id: 'f1', name: 'Folder', parent_id: null };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: movedFolder, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await foldersService.move('f1', null);

      expect(chain.update).toHaveBeenCalledWith({ parent_id: null });
      expect(result).toEqual(movedFolder);
    });
  });
});
