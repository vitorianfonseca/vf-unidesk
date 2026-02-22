import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockChain = {
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  ilike: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  single: vi.fn(),
};

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => mockChain),
    auth: { getUser: vi.fn() },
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

import {
  getInstitutions,
  getInstitutionById,
  getCoursesByInstitution,
  searchCourses,
} from './institutions.service';
import { supabase } from '@/integrations/supabase/client';

describe('institutions.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Restore default chain behavior after clearAllMocks
    mockChain.select.mockReturnThis();
    mockChain.insert.mockReturnThis();
    mockChain.update.mockReturnThis();
    mockChain.delete.mockReturnThis();
    mockChain.eq.mockReturnThis();
    mockChain.ilike.mockReturnThis();
    mockChain.order.mockReturnThis();
    mockChain.limit.mockReturnThis();
  });

  // -------------------------------------------------------
  // getInstitutions
  // -------------------------------------------------------
  describe('getInstitutions', () => {
    it('should return active institutions ordered by name', async () => {
      const institutions = [
        { id: '1', name: 'Universidade A', is_active: true },
        { id: '2', name: 'Universidade B', is_active: true },
      ];
      mockChain.order.mockResolvedValueOnce({ data: institutions, error: null });

      const result = await getInstitutions();

      expect(supabase.from).toHaveBeenCalledWith('institutions');
      expect(mockChain.select).toHaveBeenCalledWith('*');
      expect(mockChain.eq).toHaveBeenCalledWith('is_active', true);
      expect(mockChain.order).toHaveBeenCalledWith('name');
      expect(result).toEqual(institutions);
    });

    it('should return empty array when data is null', async () => {
      mockChain.order.mockResolvedValueOnce({ data: null, error: null });

      const result = await getInstitutions();
      expect(result).toEqual([]);
    });

    it('should throw on error', async () => {
      mockChain.order.mockResolvedValueOnce({
        data: null,
        error: { message: 'DB error' },
      });

      await expect(getInstitutions()).rejects.toEqual({ message: 'DB error' });
    });
  });

  // -------------------------------------------------------
  // getInstitutionById
  // -------------------------------------------------------
  describe('getInstitutionById', () => {
    it('should return a single institution by id', async () => {
      const institution = { id: 'inst-1', name: 'ISCTE', is_active: true };
      mockChain.single.mockResolvedValueOnce({ data: institution, error: null });

      const result = await getInstitutionById('inst-1');

      expect(supabase.from).toHaveBeenCalledWith('institutions');
      expect(mockChain.select).toHaveBeenCalledWith('*');
      expect(mockChain.eq).toHaveBeenCalledWith('id', 'inst-1');
      expect(mockChain.single).toHaveBeenCalled();
      expect(result).toEqual(institution);
    });

    it('should return null for PGRST116 (not found)', async () => {
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { code: 'PGRST116', message: 'not found' },
      });

      const result = await getInstitutionById('missing');
      expect(result).toBeNull();
    });

    it('should throw on non-PGRST116 errors', async () => {
      mockChain.single.mockResolvedValueOnce({
        data: null,
        error: { code: '42P01', message: 'relation error' },
      });

      await expect(getInstitutionById('inst-1')).rejects.toEqual({
        code: '42P01',
        message: 'relation error',
      });
    });
  });

  // -------------------------------------------------------
  // getCoursesByInstitution
  // -------------------------------------------------------
  describe('getCoursesByInstitution', () => {
    it('should return active courses for a given institution', async () => {
      const courses = [
        { id: 'c-1', name: 'Eng. Informatica', institution_id: 'inst-1', is_active: true },
        { id: 'c-2', name: 'Gestao', institution_id: 'inst-1', is_active: true },
      ];
      mockChain.order.mockResolvedValueOnce({ data: courses, error: null });

      const result = await getCoursesByInstitution('inst-1');

      expect(supabase.from).toHaveBeenCalledWith('courses');
      expect(mockChain.select).toHaveBeenCalledWith('*');
      expect(mockChain.eq).toHaveBeenCalledWith('institution_id', 'inst-1');
      expect(mockChain.eq).toHaveBeenCalledWith('is_active', true);
      expect(mockChain.order).toHaveBeenCalledWith('name');
      expect(result).toEqual(courses);
    });

    it('should return empty array when data is null', async () => {
      mockChain.order.mockResolvedValueOnce({ data: null, error: null });

      const result = await getCoursesByInstitution('inst-1');
      expect(result).toEqual([]);
    });

    it('should throw on error', async () => {
      mockChain.order.mockResolvedValueOnce({
        data: null,
        error: { message: 'query failed' },
      });

      await expect(getCoursesByInstitution('inst-1')).rejects.toEqual({
        message: 'query failed',
      });
    });
  });

  // -------------------------------------------------------
  // searchCourses
  // -------------------------------------------------------
  describe('searchCourses', () => {
    it('should search courses by name with ilike and limit results', async () => {
      const courses = [
        { id: 'c-1', name: 'Informatica', institution: { name: 'IST', abbreviation: 'IST' } },
      ];
      mockChain.limit.mockResolvedValueOnce({ data: courses, error: null });

      const result = await searchCourses('Inform');

      expect(supabase.from).toHaveBeenCalledWith('courses');
      expect(mockChain.select).toHaveBeenCalledWith(
        expect.stringContaining('institution:institutions(name, abbreviation)')
      );
      expect(mockChain.ilike).toHaveBeenCalledWith('name', '%Inform%');
      expect(mockChain.eq).toHaveBeenCalledWith('is_active', true);
      expect(mockChain.limit).toHaveBeenCalledWith(20);
      expect(result).toEqual(courses);
    });

    it('should return empty array when data is null', async () => {
      mockChain.limit.mockResolvedValueOnce({ data: null, error: null });

      const result = await searchCourses('xyz');
      expect(result).toEqual([]);
    });

    it('should throw on error', async () => {
      mockChain.limit.mockResolvedValueOnce({
        data: null,
        error: { message: 'search failed' },
      });

      await expect(searchCourses('test')).rejects.toEqual({ message: 'search failed' });
    });
  });
});
