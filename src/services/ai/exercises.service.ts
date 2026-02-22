import { supabase } from '@/integrations/supabase/client';
import type { Exercise, ExerciseAttempt } from '@/types/ai.types';
import { logger } from '@/lib/logger';

/**
 * Exercises Service
 * Handles CRUD operations for AI-generated exercises
 */

/**
 * Get all exercises for a subject
 */
export async function getExercisesBySubject(subjectId: string): Promise<Exercise[]> {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('subject_id', subjectId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      subjectId: row.subject_id,
      title: row.title,
      difficulty: row.difficulty,
      problemType: row.problem_type,
      problemText: row.problem_text,
      solution: row.solution,
      hints: row.hints || [],
      contextNotes: row.context_notes || [],
      createdAt: row.created_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch exercises', error);
    throw error;
  }
}

/**
 * Get a single exercise by ID
 */
export async function getExerciseById(exerciseId: string): Promise<Exercise | null> {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('id', exerciseId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return {
      id: data.id,
      subjectId: data.subject_id,
      title: data.title,
      difficulty: data.difficulty,
      problemType: data.problem_type,
      problemText: data.problem_text,
      solution: data.solution,
      hints: data.hints || [],
      contextNotes: data.context_notes || [],
      createdAt: data.created_at,
    };
  } catch (error) {
    logger.error('Failed to fetch exercise', error);
    return null;
  }
}

/**
 * Create exercises
 */
export async function createExercises(exercises: Exercise[]): Promise<Exercise[]> {
  try {
    const exercisesToInsert = exercises.map((ex) => ({
      subject_id: ex.subjectId,
      title: ex.title,
      difficulty: ex.difficulty,
      problem_type: ex.problemType,
      problem_text: ex.problemText,
      solution: ex.solution,
      hints: ex.hints,
      context_notes: ex.contextNotes,
    }));

    const { data, error } = await supabase
      .from('exercises')
      .insert(exercisesToInsert)
      .select();

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      subjectId: row.subject_id,
      title: row.title,
      difficulty: row.difficulty,
      problemType: row.problem_type,
      problemText: row.problem_text,
      solution: row.solution,
      hints: row.hints || [],
      contextNotes: row.context_notes || [],
      createdAt: row.created_at,
    }));
  } catch (error) {
    logger.error('Failed to create exercises', error);
    throw error;
  }
}

/**
 * Save exercise attempt
 */
export async function saveExerciseAttempt(
  exerciseId: string,
  userId: string,
  userSolution: string,
  isCorrect: boolean,
  feedback: string
): Promise<ExerciseAttempt> {
  try {
    const { data, error } = await supabase
      .from('exercise_attempts')
      .insert({
        exercise_id: exerciseId,
        user_id: userId,
        user_solution: userSolution,
        is_correct: isCorrect,
        feedback,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      exerciseId: data.exercise_id,
      userId: data.user_id,
      userSolution: data.user_solution,
      isCorrect: data.is_correct,
      feedback: data.feedback,
      attemptedAt: data.attempted_at,
    };
  } catch (error) {
    logger.error('Failed to save exercise attempt', error);
    throw error;
  }
}

/**
 * Get exercise attempts for a user
 */
export async function getExerciseAttempts(
  userId: string,
  exerciseId?: string
): Promise<ExerciseAttempt[]> {
  try {
    let query = supabase
      .from('exercise_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('attempted_at', { ascending: false });

    if (exerciseId) {
      query = query.eq('exercise_id', exerciseId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      exerciseId: row.exercise_id,
      userId: row.user_id,
      userSolution: row.user_solution,
      isCorrect: row.is_correct,
      feedback: row.feedback,
      attemptedAt: row.attempted_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch exercise attempts', error);
    throw error;
  }
}

/**
 * Delete an exercise
 */
export async function deleteExercise(exerciseId: string): Promise<void> {
  try {
    const { error } = await supabase.from('exercises').delete().eq('id', exerciseId);

    if (error) throw error;
  } catch (error) {
    logger.error('Failed to delete exercise', error);
    throw error;
  }
}
