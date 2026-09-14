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

const mockUpload = vi.fn();
const mockRemove = vi.fn();
const mockCreateSignedUrl = vi.fn();
const mockGetPublicUrl = vi.fn(() => ({
  data: { publicUrl: 'https://example.com/file.pdf' },
}));
const mockGetUser = vi.fn();
const mockFrom = vi.fn((..._args: unknown[]) => mockChain);

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (...args: unknown[]) => mockFrom(...args),
    auth: { getUser: (...args: unknown[]) => mockGetUser(...args) },
    storage: {
      from: vi.fn(() => ({
        upload: mockUpload,
        remove: mockRemove,
        createSignedUrl: mockCreateSignedUrl,
        getPublicUrl: mockGetPublicUrl,
      })),
    },
  },
}));

import { filesService } from './files.service';
import { supabase } from '@/integrations/supabase/client';

describe('filesService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Restore default mockChain behavior after clearAllMocks
    mockChain.select.mockReturnThis();
    mockChain.insert.mockReturnThis();
    mockChain.update.mockReturnThis();
    mockChain.delete.mockReturnThis();
    mockChain.eq.mockReturnThis();
    mockChain.order.mockReturnThis();
    mockFrom.mockReturnValue(mockChain);
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: 'https://example.com/file.pdf' },
    });
  });

  // -------------------------------------------------------
  // getBySubject
  // -------------------------------------------------------
  describe('getBySubject', () => {
    it('should query files by subject_id ordered by created_at', async () => {
      const files = [{ id: '1', name: 'a.pdf' }, { id: '2', name: 'b.pdf' }];
      mockChain.order.mockResolvedValueOnce({ data: files, error: null });

      const result = await filesService.getBySubject('subj-1');

      expect(mockFrom).toHaveBeenCalledWith('files');
      expect(mockChain.select).toHaveBeenCalledWith('*');
      expect(mockChain.eq).toHaveBeenCalledWith('subject_id', 'subj-1');
      expect(mockChain.order).toHaveBeenCalledWith('created_at');
      expect(result).toEqual(files);
    });

    it('should throw when supabase returns an error', async () => {
      mockChain.order.mockResolvedValueOnce({
        data: null,
        error: { message: 'DB error', code: '42P01' },
      });

      await expect(filesService.getBySubject('subj-1')).rejects.toEqual({
        message: 'DB error',
        code: '42P01',
      });
    });
  });

  // -------------------------------------------------------
  // getById
  // -------------------------------------------------------
  describe('getById', () => {
    it('should return a single file by id', async () => {
      const file = { id: 'f-1', name: 'report.pdf', storage_path: 'u/s/report.pdf' };
      mockChain.single.mockResolvedValueOnce({ data: file, error: null });

      const result = await filesService.getById('f-1');

      expect(mockFrom).toHaveBeenCalledWith('files');
      expect(mockChain.select).toHaveBeenCalledWith('*');
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'f-1');
      expect(mockChain.single).toHaveBeenCalled();
      expect(result).toEqual(file);
    });

    it('should return null when PGRST116 (not found) is returned', async () => {
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { code: 'PGRST116', message: 'not found' },
      });

      const result = await filesService.getById('missing');
      expect(result).toBeNull();
    });

    it('should throw on non-PGRST116 errors', async () => {
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { code: '42P01', message: 'relation does not exist' },
      });

      await expect(filesService.getById('f-1')).rejects.toEqual({
        code: '42P01',
        message: 'relation does not exist',
      });
    });
  });

  // -------------------------------------------------------
  // getPublicUrl
  // -------------------------------------------------------
  describe('getPublicUrl', () => {
    it('should return public URL for a storage path', () => {
      const url = filesService.getPublicUrl('user/subj/file.pdf');

      expect(supabase.storage.from).toHaveBeenCalledWith('subject-files');
      expect(mockGetPublicUrl).toHaveBeenCalledWith('user/subj/file.pdf');
      expect(url).toBe('https://example.com/file.pdf');
    });
  });

  // -------------------------------------------------------
  // getFileType
  // -------------------------------------------------------
  describe('getFileType', () => {
    it('should return "pdf" for .pdf files', () => {
      expect(filesService.getFileType('report.pdf')).toBe('pdf');
    });

    it('should return "document" for .docx files', () => {
      expect(filesService.getFileType('essay.docx')).toBe('document');
    });

    it('should return "image" for .jpg files', () => {
      expect(filesService.getFileType('photo.jpg')).toBe('image');
    });

    it('should return "image" for .png files', () => {
      expect(filesService.getFileType('screenshot.png')).toBe('image');
    });

    it('should return "video" for .mp4 files', () => {
      expect(filesService.getFileType('video.mp4')).toBe('video');
    });

    it('should return "audio" for .mp3 files', () => {
      expect(filesService.getFileType('song.mp3')).toBe('audio');
    });

    it('should return "archive" for .zip files', () => {
      expect(filesService.getFileType('archive.zip')).toBe('archive');
    });

    it('should return "code" for .ts files', () => {
      expect(filesService.getFileType('index.ts')).toBe('code');
    });

    it('should return "other" for unknown extensions', () => {
      expect(filesService.getFileType('data.xyz')).toBe('other');
    });

    it('should return "other" when there is no extension', () => {
      expect(filesService.getFileType('Makefile')).toBe('other');
    });
  });

  // -------------------------------------------------------
  // delete
  // -------------------------------------------------------
  describe('delete', () => {
    it('should fetch the file, remove from storage, and delete the DB row', async () => {
      const file = { id: 'f-1', name: 'a.pdf', file_path: 'u/s/a.pdf' };

      // First from() call: getById chain -> .select('*').eq('id', id).single()
      const getByIdChain = {
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockReturnThis(),
        update: vi.fn().mockReturnThis(),
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValueOnce({ data: file, error: null }),
      };

      // Second from() call: delete chain -> .delete().eq('id', id)
      const deleteChain = {
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockReturnThis(),
        update: vi.fn().mockReturnThis(),
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValueOnce({ error: null }),
        order: vi.fn().mockReturnThis(),
        single: vi.fn(),
      };

      mockFrom
        .mockReturnValueOnce(getByIdChain as any)
        .mockReturnValueOnce(deleteChain as any);

      mockRemove.mockResolvedValueOnce({ error: null });

      await filesService.delete('f-1');

      expect(mockFrom).toHaveBeenCalledWith('files');
      expect(getByIdChain.single).toHaveBeenCalled();
      expect(mockRemove).toHaveBeenCalledWith(['u/s/a.pdf']);
      expect(deleteChain.delete).toHaveBeenCalled();
      expect(deleteChain.eq).toHaveBeenCalledWith('id', 'f-1');
    });

    it('should throw if file is not found', async () => {
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { code: 'PGRST116', message: 'not found' },
      });

      await expect(filesService.delete('missing')).rejects.toThrow('File not found');
    });

    it('should throw if storage removal fails', async () => {
      const file = { id: 'f-1', name: 'a.pdf', file_path: 'u/s/a.pdf' };

      const getByIdChain = {
        select: vi.fn().mockReturnThis(),
        insert: vi.fn().mockReturnThis(),
        update: vi.fn().mockReturnThis(),
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValueOnce({ data: file, error: null }),
      };

      mockFrom.mockReturnValueOnce(getByIdChain as any);
      mockRemove.mockResolvedValueOnce({ error: { message: 'storage error' } });

      await expect(filesService.delete('f-1')).rejects.toEqual({ message: 'storage error' });
    });
  });
});
