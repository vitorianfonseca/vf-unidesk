import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

export type EventType = Database['public']['Enums']['event_type'];

export interface AcademicEvent {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  abbreviation: string | null;
  description: string | null;
  event_type: EventType | null;
  start_time: string;
  end_time: string;
  location: string | null;
  is_recurring: boolean | null;
  recurrence_rule: string | null;
  created_at: string;
  updated_at: string;
}

type AcademicEventInsert = Database['public']['Tables']['academic_events']['Insert'];
type AcademicEventUpdate = Database['public']['Tables']['academic_events']['Update'];

export const academicEventsService = {
  // Get all events for the current user
  async getAll(): Promise<AcademicEvent[]> {
    const { data, error } = await supabase
      .from('academic_events')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data as AcademicEvent[];
  },

  // Get events for a date range
  async getByDateRange(startDate: string, endDate: string): Promise<AcademicEvent[]> {
    const { data, error } = await supabase
      .from('academic_events')
      .select('*')
      .gte('start_time', startDate)
      .lte('start_time', endDate)
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data as AcademicEvent[];
  },

  // Get events for a specific subject
  async getBySubject(subjectId: string): Promise<AcademicEvent[]> {
    const { data, error } = await supabase
      .from('academic_events')
      .select('*')
      .eq('subject_id', subjectId)
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data as AcademicEvent[];
  },

  // Get single event by id
  async getById(id: string): Promise<AcademicEvent | null> {
    const { data, error } = await supabase
      .from('academic_events')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as AcademicEvent | null;
  },

  // Create new event
  async create(event: Omit<AcademicEventInsert, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<AcademicEvent> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('academic_events')
      .insert({
        ...event,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as AcademicEvent;
  },

  // Update event
  async update(id: string, updates: AcademicEventUpdate): Promise<AcademicEvent> {
    const { data, error } = await supabase
      .from('academic_events')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as AcademicEvent;
  },

  // Delete event
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('academic_events')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Delete all events for the current user
  async deleteAll(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('academic_events')
      .delete()
      .eq('user_id', user.id);

    if (error) throw error;
  },

  // Subscribe to event changes for real-time updates
  subscribeToChanges(userId: string, callback: () => void) {
    return supabase
      .channel('academic-events-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'academic_events',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
