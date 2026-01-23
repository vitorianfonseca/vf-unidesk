import { supabase } from '@/integrations/supabase/client';
import type { Assignment, AssignmentStatus } from '@/types/subjects';

export const assignmentsService = {
  // Get all assignments for the current user
  async getAll(): Promise<Assignment[]> {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data as Assignment[];
  },

  // Get assignments for a specific subject
  async getBySubject(subjectId: string): Promise<Assignment[]> {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .eq('subject_id', subjectId)
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data as Assignment[];
  },

  // Get pending assignments (not completed)
  async getPending(): Promise<Assignment[]> {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .neq('status', 'completed')
      .order('due_date', { ascending: true });

    if (error) throw error;
    return data as Assignment[];
  },

  // Get single assignment by id
  async getById(id: string): Promise<Assignment | null> {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Assignment | null;
  },

  // Create new assignment
  async create(assignment: Omit<Assignment, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Assignment> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('assignments')
      .insert({
        ...assignment,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Assignment;
  },

  // Update assignment
  async update(id: string, updates: Partial<Assignment>): Promise<Assignment> {
    const { data, error } = await supabase
      .from('assignments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Assignment;
  },

  // Update assignment status
  async updateStatus(id: string, status: AssignmentStatus): Promise<Assignment> {
    const { data, error } = await supabase
      .from('assignments')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Assignment;
  },

  // Delete assignment
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('assignments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Subscribe to assignment changes for real-time updates
  subscribeToChanges(userId: string, callback: () => void) {
    return supabase
      .channel('assignments-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assignments',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
