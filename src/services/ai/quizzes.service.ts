import { supabase } from '@/integrations/supabase/client';
import type { Quiz, QuizResult, QuizAnswer } from '@/types/ai.types';
import { logger } from '@/lib/logger';

/**
 * Quizzes Service
 * Handles CRUD operations for AI-generated quizzes and results
 */

/**
 * Get all quizzes for a note
 */
export async function getQuizzesByNote(noteId: string): Promise<Quiz[]> {
  try {
    const { data, error } = await supabase
      .from('quizzes')
      .select(
        `
        *,
        quiz_questions (*)
      `
      )
      .eq('note_id', noteId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      noteId: row.note_id,
      subjectId: row.subject_id,
      title: row.title,
      difficulty: row.difficulty,
      questionCount: row.question_count,
      correctionMode: row.correction_mode,
      questions: (row.quiz_questions || [])
        .sort((a: any, b: any) => a.order_index - b.order_index)
        .map((q: any) => ({
          id: q.id,
          questionText: q.question_text,
          questionType: q.question_type,
          options: q.options,
          correctAnswer: q.correct_answer,
          explanation: q.explanation,
          orderIndex: q.order_index,
        })),
      createdAt: row.created_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch quizzes', error);
    throw error;
  }
}

/**
 * Get a single quiz by ID
 */
export async function getQuizById(quizId: string): Promise<Quiz | null> {
  try {
    const { data, error } = await supabase
      .from('quizzes')
      .select(
        `
        *,
        quiz_questions (*)
      `
      )
      .eq('id', quizId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return {
      id: data.id,
      noteId: data.note_id,
      subjectId: data.subject_id,
      title: data.title,
      difficulty: data.difficulty,
      questionCount: data.question_count,
      correctionMode: data.correction_mode,
      questions: (data.quiz_questions || [])
        .sort((a: any, b: any) => a.order_index - b.order_index)
        .map((q: any) => ({
          id: q.id,
          questionText: q.question_text,
          questionType: q.question_type,
          options: q.options,
          correctAnswer: q.correct_answer,
          explanation: q.explanation,
          orderIndex: q.order_index,
        })),
      createdAt: data.created_at,
    };
  } catch (error) {
    logger.error('Failed to fetch quiz', error);
    return null;
  }
}

/**
 * Create a new quiz with questions
 */
export async function createQuiz(quiz: Quiz): Promise<Quiz> {
  try {
    // Insert quiz
    const { data: quizData, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        note_id: quiz.noteId,
        subject_id: quiz.subjectId,
        title: quiz.title,
        difficulty: quiz.difficulty,
        question_count: quiz.questionCount,
        correction_mode: quiz.correctionMode,
      })
      .select()
      .single();

    if (quizError) throw quizError;

    // Insert questions
    const questionsToInsert = quiz.questions.map((q) => ({
      quiz_id: quizData.id,
      question_text: q.questionText,
      question_type: q.questionType,
      options: q.options || null,
      correct_answer: q.correctAnswer,
      explanation: q.explanation,
      order_index: q.orderIndex,
    }));

    const { data: questionsData, error: questionsError } = await supabase
      .from('quiz_questions')
      .insert(questionsToInsert)
      .select();

    if (questionsError) throw questionsError;

    return {
      ...quiz,
      id: quizData.id,
      questions: (questionsData || []).map((q) => ({
        id: q.id,
        questionText: q.question_text,
        questionType: q.question_type,
        options: q.options,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
        orderIndex: q.order_index,
      })),
      createdAt: quizData.created_at,
    };
  } catch (error) {
    logger.error('Failed to create quiz', error);
    throw error;
  }
}

/**
 * Save quiz results
 */
export async function saveQuizResult(
  quizId: string,
  userId: string,
  answers: QuizAnswer[]
): Promise<QuizResult> {
  try {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score = (correctCount / answers.length) * 100;

    const { data, error } = await supabase
      .from('quiz_results')
      .insert({
        quiz_id: quizId,
        user_id: userId,
        score,
        answers,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      quizId: data.quiz_id,
      userId: data.user_id,
      score: data.score,
      answers: data.answers,
      completedAt: data.completed_at,
    };
  } catch (error) {
    logger.error('Failed to save quiz result', error);
    throw error;
  }
}

/**
 * Get quiz results for a user
 */
export async function getQuizResults(userId: string, quizId?: string): Promise<QuizResult[]> {
  try {
    let query = supabase
      .from('quiz_results')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false });

    if (quizId) {
      query = query.eq('quiz_id', quizId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return (data || []).map((row) => ({
      id: row.id,
      quizId: row.quiz_id,
      userId: row.user_id,
      score: row.score,
      answers: row.answers,
      completedAt: row.completed_at,
    }));
  } catch (error) {
    logger.error('Failed to fetch quiz results', error);
    throw error;
  }
}

/**
 * Delete a quiz
 */
export async function deleteQuiz(quizId: string): Promise<void> {
  try {
    const { error } = await supabase.from('quizzes').delete().eq('id', quizId);

    if (error) throw error;
  } catch (error) {
    logger.error('Failed to delete quiz', error);
    throw error;
  }
}
