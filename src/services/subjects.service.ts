import { supabase } from '@/integrations/supabase/client';
import type { Subject, SubjectStats } from '@/types/subjects';

export const subjectsService = {
  // Get all subjects for current user
  async getAll(): Promise<Subject[]> {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('name');

    if (error) throw error;
    return data as Subject[];
  },

  // Get single subject by id
  async getById(id: string): Promise<Subject | null> {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Subject;
  },

  // Get subject by code or abbreviation
  async getByCode(code: string): Promise<Subject | null> {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .or(`code.eq.${code},abbreviation.ilike.${code}`)
      .maybeSingle();

    if (error) {
      console.error('Error fetching subject by code:', error);
      throw error;
    }
    return data as Subject | null;
  },

  // Create new subject
  async create(subject: Omit<Subject, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Subject> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('subjects')
      .insert({
        ...subject,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Subject;
  },

  // Update subject
  async update(id: string, updates: Partial<Subject>): Promise<Subject> {
    const { data, error } = await supabase
      .from('subjects')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Subject;
  },

  // Delete subject
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Get subject statistics
  async getStats(id: string): Promise<SubjectStats> {
    const { data, error } = await supabase
      .rpc('get_subject_stats', { subject_uuid: id });

    if (error) throw error;
    // The RPC function now returns a JSON object directly, not an array
    return data as SubjectStats;
  },

  // Subscribe to subject changes
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  subscribeToChanges(userId: string, callback: (payload: any) => void) {
    return supabase
      .channel('subjects-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'subjects',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
