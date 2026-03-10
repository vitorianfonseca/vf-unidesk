import { supabase } from '@/integrations/supabase/client';
import type { Exam } from '@/types/subjects';

export const examsService = {
  // Get all exams for the current user
  async getAll(): Promise<Exam[]> {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .order('date', { ascending: true });

    if (error) throw error;
    return data as Exam[];
  },

  // Get exams for a specific subject
  async getBySubject(subjectId: string): Promise<Exam[]> {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('subject_id', subjectId)
      .order('date', { ascending: true });

    if (error) throw error;
    return data as Exam[];
  },

  // Get upcoming exams (not completed)
  async getUpcoming(): Promise<Exam[]> {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('is_completed', false)
      .gte('date', new Date().toISOString())
      .order('date', { ascending: true });

    if (error) throw error;
    return data as Exam[];
  },

  // Get single exam by id
  async getById(id: string): Promise<Exam | null> {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Exam | null;
  },

  // Create new exam
  async create(exam: Omit<Exam, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Exam> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('exams')
      .insert({
        ...exam,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Exam;
  },

  // Update exam
  async update(id: string, updates: Partial<Exam>): Promise<Exam> {
    // Only pass columns that exist in the DB
    const allowed = ['title', 'subject_id', 'date', 'duration', 'room', 'type', 'notes', 'is_completed', 'grade', 'max_grade'];
    const payload = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)));

    const { data, error } = await supabase
      .from('exams')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Exam;
  },

  // Mark exam as completed
  async markCompleted(id: string, grade?: number): Promise<Exam> {
    const updates: Record<string, unknown> = { is_completed: true };
    if (grade !== undefined) updates.grade = grade;

    const { data, error } = await supabase
      .from('exams')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Exam;
  },

  // Delete exam
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('exams')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Subscribe to exam changes for real-time updates
  subscribeToChanges(userId: string, callback: () => void) {
    return supabase
      .channel('exams-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exams',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
