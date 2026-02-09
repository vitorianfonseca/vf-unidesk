import { supabase } from '@/integrations/supabase/client';
import type { Grade } from '@/types/subjects';

export const gradesService = {
  // Get all grades for the current user
  async getAll(): Promise<Grade[]> {
    const { data, error } = await supabase
      .from('grades')
      .select('*')
      .order('date', { ascending: false });

    if (error) throw error;
    return data as Grade[];
  },

  // Get grades for a specific subject
  async getBySubject(subjectId: string): Promise<Grade[]> {
    const { data, error } = await supabase
      .from('grades')
      .select('*')
      .eq('subject_id', subjectId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data as Grade[];
  },

  // Get single grade by id
  async getById(id: string): Promise<Grade | null> {
    const { data, error } = await supabase
      .from('grades')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Grade | null;
  },

  // Create new grade
  async create(grade: Omit<Grade, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Grade> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('grades')
      .insert({
        ...grade,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Grade;
  },

  // Update grade
  async update(id: string, updates: Partial<Grade>): Promise<Grade> {
    const { data, error } = await supabase
      .from('grades')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Grade;
  },

  // Delete grade
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Calculate weighted average for a subject
  calculateWeightedAverage(grades: Grade[]): number | null {
    if (grades.length === 0) return null;

    let totalWeight = 0;
    let weightedSum = 0;
    let hasWeights = false;

    grades.forEach(g => {
      const maxGrade = g.max_grade || 20; // Default to 20 (Portuguese scale)
      const normalizedGrade = (g.grade / maxGrade) * 20; // Normalize to 0-20 scale
      const weight = g.weight || 1;

      if (g.weight !== null && g.weight !== undefined) {
        hasWeights = true;
      }

      weightedSum += normalizedGrade * weight;
      totalWeight += weight;
    });

    if (totalWeight === 0) return null;

    const average = weightedSum / totalWeight;
    return Math.round(average * 100) / 100; // Round to 2 decimal places
  },

  // Subscribe to grade changes for real-time updates
  subscribeToChanges(userId: string, callback: () => void) {
    return supabase
      .channel('grades-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'grades',
          filter: `user_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
  },
};
