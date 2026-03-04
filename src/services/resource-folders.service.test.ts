import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockChain = {
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  is: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  single: vi.fn(),
};

const mockGetUser = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => mockChain),
    auth: { getUser: (...args: unknown[]) => mockGetUser(...args) },
  },
}));

import { resourcesService } from './resource-folders.service';
import { supabase } from '@/integrations/supabase/client';

describe('resourcesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChain.select.mockReturnThis();
    mockChain.insert.mockReturnThis();
    mockChain.update.mockReturnThis();
    mockChain.delete.mockReturnThis();
    mockChain.eq.mockReturnThis();
    mockChain.is.mockReturnThis();
    mockChain.order.mockReturnThis();
  });

  // -------------------------------------------------------
  // getFiles
  // -------------------------------------------------------
  describe('getFiles', () => {
    it('should return mapped files for a subject', async () => {
      const raw = [
        { id: 'f1', name: 'notes.pdf', url: 'https://example.com/notes.pdf', file_type: 'pdf', position: 0, folder_id: null, created_at: '2025-01-01T00:00:00Z' },
      ];
      mockChain.order.mockResolvedValueOnce({ data: raw, error: null });

      const result = await resourcesService.getFiles('subj-1');

      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.select).toHaveBeenCalledWith('id, name, url, file_type, position, folder_id, created_at');
      expect(mockChain.eq).toHaveBeenCalledWith('subject_id', 'subj-1');
      expect(mockChain.is).toHaveBeenCalledWith('deleted_at', null);
      expect(result).toEqual([
        { id: 'f1', name: 'notes.pdf', url: 'https://example.com/notes.pdf', type: 'pdf', position: 0, folder_id: null, created_at: '2025-01-01T00:00:00Z' },
      ]);
    });

    it('should return empty array when no files', async () => {
      mockChain.order.mockResolvedValueOnce({ data: null, error: null });
      const result = await resourcesService.getFiles('subj-1');
      expect(result).toEqual([]);
    });

    it('should throw on query error', async () => {
      mockChain.order.mockResolvedValueOnce({ data: null, error: { message: 'query failed' } });
      await expect(resourcesService.getFiles('subj-1')).rejects.toEqual({ message: 'query failed' });
    });
  });

  // -------------------------------------------------------
  // createFiles
  // -------------------------------------------------------
  describe('createFiles', () => {
    it('should insert files with the authenticated user id', async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'user-1' } } });
      mockChain.insert.mockResolvedValueOnce({ error: null });

      await resourcesService.createFiles([
        { subject_id: 'subj-1', name: 'slide.pdf', url: 'https://example.com/slide.pdf', file_type: 'pdf' },
      ]);

      expect(mockGetUser).toHaveBeenCalled();
      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.insert).toHaveBeenCalledWith([
        expect.objectContaining({ user_id: 'user-1', subject_id: 'subj-1', name: 'slide.pdf', file_type: 'pdf' }),
      ]);
    });

    it('should throw if user is not authenticated', async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: null } });
      await expect(
        resourcesService.createFiles([{ subject_id: 'subj-1', name: 'f.pdf', url: 'http://x.com/f.pdf' }])
      ).rejects.toThrow('User not authenticated');
    });

    it('should default file_type to "file"', async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'user-1' } } });
      mockChain.insert.mockResolvedValueOnce({ error: null });

      await resourcesService.createFiles([{ subject_id: 'subj-1', name: 'doc.txt', url: 'http://x.com/doc.txt' }]);

      expect(mockChain.insert).toHaveBeenCalledWith([
        expect.objectContaining({ file_type: 'file' }),
      ]);
    });

    it('should throw on insert error', async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'user-1' } } });
      mockChain.insert.mockResolvedValueOnce({ error: { message: 'insert failed' } });

      await expect(
        resourcesService.createFiles([{ subject_id: 'subj-1', name: 'f.pdf', url: 'http://x.com/f.pdf' }])
      ).rejects.toEqual({ message: 'insert failed' });
    });
  });

  // -------------------------------------------------------
  // deleteFile
  // -------------------------------------------------------
  describe('deleteFile', () => {
    it('should soft-delete a file by setting deleted_at', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: null });

      await resourcesService.deleteFile('rf-1');

      expect(supabase.from).toHaveBeenCalledWith('resource_files');
      expect(mockChain.update).toHaveBeenCalledWith(
        expect.objectContaining({ deleted_at: expect.any(String) })
      );
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'rf-1');
    });

    it('should throw on delete error', async () => {
      mockChain.eq.mockResolvedValueOnce({ error: { message: 'delete failed' } });
      await expect(resourcesService.deleteFile('rf-1')).rejects.toEqual({ message: 'delete failed' });
    });
  });
});
