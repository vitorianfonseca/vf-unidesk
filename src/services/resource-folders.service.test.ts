import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockChain = {
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  single: vi.fn(),
};

const mockGetUser = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => mockChain),
    auth: { getUser: (...args: unknown[]) => mockGetUser(...args) },
    channel: vi.fn(() => ({ on: vi.fn().mockReturnThis(), subscribe: vi.fn() })),
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn(),
        remove: vi.fn(),
        createSignedUrl: vi.fn(),
        getPublicUrl: vi.fn(() => ({ data: { publicUrl: 'https://example.com/file.pdf' } })),
      })),
    },
  },
}));

import { resourceFoldersService } from './resource-folders.service';
import { supabase } from '@/integrations/supabase/client';

describe('resourceFoldersService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Restore default chain behavior after clearAllMocks
    mockChain.select.mockReturnThis();
    mockChain.insert.mockReturnThis();
    mockChain.update.mockReturnThis();
    mockChain.delete.mockReturnThis();
    mockChain.eq.mockReturnThis();
    mockChain.order.mockReturnThis();
  });

  // -------------------------------------------------------
  // createFolder
  // -------------------------------------------------------
  describe('createFolder', () => {
    it('should authenticate then insert a folder and return it', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: { id: 'user-1' } },
      });

      const createdFolder = {
        id: 'folder-1',
        user_id: 'user-1',
        subject_id: 'subj-1',
        parent_id: null,
        name: 'Lectures',
        icon: 'folder',
        color: '#888888',
      };
      mockChain.single.mockResolvedValueOnce({ data: createdFolder, error: null });

      const result = await resourceFoldersService.createFolder({
        subject_id: 'subj-1',
        name: 'Lectures',
      });

      expect(mockGetUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('resource_folders');
      expect(mockChain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-1',
          subject_id: 'subj-1',
          name: 'Lectures',
          parent_id: null,
          icon: 'folder',
          color: '#888888',
        })
      );
      expect(mockChain.select).toHaveBeenCalled();
      expect(mockChain.single).toHaveBeenCalled();
      expect(result).toEqual(createdFolder);
    });

    it('should throw if user is not authenticated', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: null },
      });

      await expect(
        resourceFoldersService.createFolder({
          subject_id: 'subj-1',
          name: 'Lectures',
        })
      ).rejects.toThrow('User not authenticated');
    });

    it('should pass optional parent_id, icon, and color', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: { id: 'user-1' } },
      });

      mockChain.single.mockResolvedValueOnce({
        data: { id: 'folder-2' },
        error: null,
      });

      await resourceFoldersService.createFolder({
        subject_id: 'subj-1',
        parent_id: 'parent-1',
        name: 'Subfolder',
        icon: 'book',
        color: '#FF0000',
      });

      expect(mockChain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          parent_id: 'parent-1',
          icon: 'book',
          color: '#FF0000',
        })
      );
    });

    it('should throw on insert error', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: { id: 'user-1' } },
      });
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { message: 'insert failed' },
      });

      await expect(
        resourceFoldersService.createFolder({ subject_id: 's', name: 'X' })
      ).rejects.toEqual({ message: 'insert failed' });
    });
  });

  // -------------------------------------------------------
  // deleteFolder
  // -------------------------------------------------------
  describe('deleteFolder', () => {
    it('should delete a folder by id', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: null });

      await resourceFoldersService.deleteFolder('folder-1');

      expect(supabase.from).toHaveBeenCalledWith('resource_folders');
      expect(mockChain.delete).toHaveBeenCalled();
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'folder-1');
    });

    it('should throw on delete error', async () => {
      mockChain.eq.mockResolvedValueOnce({
        error: { message: 'delete failed' },
      });

      await expect(resourceFoldersService.deleteFolder('folder-1')).rejects.toEqual({
        message: 'delete failed',
      });
    });
  });

  // -------------------------------------------------------
  // createFile
  // -------------------------------------------------------
  describe('createFile', () => {
    it('should authenticate then insert a file record and return it', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: { id: 'user-1' } },
      });

      const createdFile = {
        id: 'rf-1',
        user_id: 'user-1',
        subject_id: 'subj-1',
        folder_id: 'folder-1',
        name: 'notes.pdf',
        url: 'https://example.com/notes.pdf',
        file_type: 'pdf',
      };
      mockChain.single.mockResolvedValueOnce({ data: createdFile, error: null });

      const result = await resourceFoldersService.createFile({
        subject_id: 'subj-1',
        folder_id: 'folder-1',
        name: 'notes.pdf',
        url: 'https://example.com/notes.pdf',
        file_type: 'pdf',
      });

      expect(mockGetUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-1',
          subject_id: 'subj-1',
          folder_id: 'folder-1',
          name: 'notes.pdf',
          url: 'https://example.com/notes.pdf',
          file_type: 'pdf',
        })
      );
      expect(result).toEqual(createdFile);
    });

    it('should throw if user is not authenticated', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: null },
      });

      await expect(
        resourceFoldersService.createFile({
          subject_id: 'subj-1',
          name: 'notes.pdf',
          url: 'https://example.com/notes.pdf',
        })
      ).rejects.toThrow('User not authenticated');
    });

    it('should default folder_id to null and file_type to "file"', async () => {
      mockGetUser.mockResolvedValueOnce({
        data: { user: { id: 'user-1' } },
      });
      mockChain.single.mockResolvedValueOnce({ data: { id: 'rf-2' }, error: null });

      await resourceFoldersService.createFile({
        subject_id: 'subj-1',
        name: 'doc.txt',
        url: 'https://example.com/doc.txt',
      });

      expect(mockChain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          folder_id: null,
          file_type: 'file',
        })
      );
    });
  });

  // -------------------------------------------------------
  // moveFile
  // -------------------------------------------------------
  describe('moveFile', () => {
    it('should update the folder_id for a file', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: null });

      await resourceFoldersService.moveFile('rf-1', 'folder-2');

      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.update).toHaveBeenCalledWith({ folder_id: 'folder-2' });
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'rf-1');
    });

    it('should allow moving to root (null folder)', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: null });

      await resourceFoldersService.moveFile('rf-1', null);

      expect(mockChain.update).toHaveBeenCalledWith({ folder_id: null });
    });

    it('should throw on update error', async () => {
      mockChain.eq.mockResolvedValueOnce({
        error: { message: 'update failed' },
      });

      await expect(resourceFoldersService.moveFile('rf-1', 'folder-2')).rejects.toEqual({
        message: 'update failed',
      });
    });
  });

  // -------------------------------------------------------
  // deleteFile
  // -------------------------------------------------------
  describe('deleteFile', () => {
    it('should soft-delete a resource file by id (update deleted_at)', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: null });

      await resourceFoldersService.deleteFile('rf-1');

      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.update).toHaveBeenCalledWith(expect.objectContaining({ deleted_at: expect.any(String) }));
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'rf-1');
    });

    it('should throw on delete error', async () => {
      mockChain.eq.mockResolvedValueOnce({
        error: { message: 'delete failed' },
      });

      await expect(resourceFoldersService.deleteFile('rf-1')).rejects.toEqual({
        message: 'delete failed',
      });
    });
  });
});
