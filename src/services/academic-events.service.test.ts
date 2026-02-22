import { describe, it, expect, vi, beforeEach } from 'vitest';
import { academicEventsService } from './academic-events.service';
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

describe('academicEventsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all events ordered by start_time ascending', async () => {
      const mockEvents = [
        { id: '1', title: 'Lecture', start_time: '2024-01-01T09:00:00' },
        { id: '2', title: 'Lab', start_time: '2024-01-01T14:00:00' },
      ];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockEvents, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await academicEventsService.getAll();

      expect(mockFrom).toHaveBeenCalledWith('academic_events');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.order).toHaveBeenCalledWith('start_time', { ascending: true });
      expect(result).toEqual(mockEvents);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: null, error: { message: 'DB error' } });
      mockFrom.mockReturnValue(chain);

      await expect(academicEventsService.getAll()).rejects.toEqual({ message: 'DB error' });
    });
  });

  describe('getByDateRange', () => {
    it('should return events within the specified date range', async () => {
      const mockEvents = [
        { id: '1', title: 'Midterm', start_time: '2024-03-15T10:00:00' },
      ];

      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: mockEvents, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await academicEventsService.getByDateRange(
        '2024-03-01T00:00:00',
        '2024-03-31T23:59:59'
      );

      expect(mockFrom).toHaveBeenCalledWith('academic_events');
      expect(chain.select).toHaveBeenCalledWith('*');
      expect(chain.gte).toHaveBeenCalledWith('start_time', '2024-03-01T00:00:00');
      expect(chain.lte).toHaveBeenCalledWith('start_time', '2024-03-31T23:59:59');
      expect(chain.order).toHaveBeenCalledWith('start_time', { ascending: true });
      expect(result).toEqual(mockEvents);
    });

    it('should return empty array when no events in range', async () => {
      const chain = createMockChain();
      chain.order.mockResolvedValue({ data: [], error: null });
      mockFrom.mockReturnValue(chain);

      const result = await academicEventsService.getByDateRange(
        '2024-06-01T00:00:00',
        '2024-06-30T23:59:59'
      );

      expect(result).toEqual([]);
    });
  });

  describe('create', () => {
    it('should create an event with the authenticated user id', async () => {
      const mockUser = { id: 'user-1', email: 'test@example.com' };
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });

      const newEvent = {
        subject_id: 'sub-1',
        title: 'Final Exam',
        description: 'Chapters 1-10',
        event_type: 'exam' as const,
        start_time: '2024-05-20T09:00:00',
        end_time: '2024-05-20T12:00:00',
        location: 'Room 101',
        is_recurring: false,
        recurrence_rule: null,
      };
      const createdEvent = { id: 'ev-1', ...newEvent, user_id: 'user-1', created_at: '', updated_at: '' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: createdEvent, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await academicEventsService.create(newEvent);

      expect(mockGetUser).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith('academic_events');
      expect(chain.insert).toHaveBeenCalledWith({
        ...newEvent,
        user_id: 'user-1',
      });
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(createdEvent);
    });

    it('should throw when user is not authenticated', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

      await expect(
        academicEventsService.create({
          subject_id: 'sub-1',
          title: 'Test',
          description: null,
          event_type: 'class',
          start_time: '2024-01-01T09:00:00',
          end_time: '2024-01-01T10:00:00',
          location: null,
          is_recurring: false,
          recurrence_rule: null,
        })
      ).rejects.toThrow('User not authenticated');
    });
  });

  describe('update', () => {
    it('should update an event and return the updated data', async () => {
      const updatedEvent = { id: 'ev-1', title: 'Updated Exam', location: 'Room 202' };

      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: updatedEvent, error: null });
      mockFrom.mockReturnValue(chain);

      const result = await academicEventsService.update('ev-1', {
        title: 'Updated Exam',
        location: 'Room 202',
      });

      expect(mockFrom).toHaveBeenCalledWith('academic_events');
      expect(chain.update).toHaveBeenCalledWith({
        title: 'Updated Exam',
        location: 'Room 202',
      });
      expect(chain.eq).toHaveBeenCalledWith('id', 'ev-1');
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(updatedEvent);
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.single.mockResolvedValue({ data: null, error: { message: 'Update failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(
        academicEventsService.update('ev-1', { title: 'X' })
      ).rejects.toEqual({ message: 'Update failed' });
    });
  });

  describe('delete', () => {
    it('should delete an event by id', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: null });
      mockFrom.mockReturnValue(chain);

      await academicEventsService.delete('ev-1');

      expect(mockFrom).toHaveBeenCalledWith('academic_events');
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith('id', 'ev-1');
    });

    it('should throw on error', async () => {
      const chain = createMockChain();
      chain.eq.mockResolvedValue({ data: null, error: { message: 'Delete failed' } });
      mockFrom.mockReturnValue(chain);

      await expect(academicEventsService.delete('ev-1')).rejects.toEqual({
        message: 'Delete failed',
      });
    });
  });
});
