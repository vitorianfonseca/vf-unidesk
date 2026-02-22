import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiProvider } from '@/services/ai/ai-provider.service';
import {
  createQuiz,
  getQuizzesByNote,
  getQuizById,
  saveQuizResult,
  getQuizResults,
  deleteQuiz,
} from '@/services/ai/quizzes.service';
import type { QuizOptions, QuizAnswer } from '@/types/ai.types';
import { toast } from 'sonner';

/**
 * Hook to fetch quizzes for a note
 */
export function useQuizzes(noteId: string) {
  return useQuery({
    queryKey: ['quizzes', noteId],
    queryFn: () => getQuizzesByNote(noteId),
    enabled: !!noteId,
  });
}

/**
 * Hook to fetch a single quiz
 */
export function useQuiz(quizId: string) {
  return useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => getQuizById(quizId),
    enabled: !!quizId,
  });
}

/**
 * Hook to generate a new quiz
 */
export function useGenerateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      noteId,
      subjectId,
      noteContent,
      options,
    }: {
      noteId: string;
      subjectId?: string;
      noteContent: string;
      options: QuizOptions;
    }) => {
      // Generate quiz with AI
      const quiz = await aiProvider.generateQuiz(noteContent, options);

      // Set noteId and subjectId
      quiz.noteId = noteId;
      quiz.subjectId = subjectId;

      // Save to database
      return await createQuiz(quiz);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['quizzes', variables.noteId] });
      toast.success('Quiz gerado com sucesso!');
    },
    onError: () => {
      toast.error('Erro ao gerar quiz. Tenta novamente.');
    },
  });
}

/**
 * Hook to save quiz results
 */
export function useSaveQuizResult() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      userId,
      answers,
    }: {
      quizId: string;
      userId: string;
      answers: QuizAnswer[];
    }) => saveQuizResult(quizId, userId, answers),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['quiz-results', variables.userId] });
      toast.success(`Quiz concluído! Pontuação: ${data.score.toFixed(1)}%`);
    },
    onError: () => {
      toast.error('Erro ao guardar resultados do quiz');
    },
  });
}

/**
 * Hook to fetch quiz results for a user
 */
export function useQuizResults(userId: string, quizId?: string) {
  return useQuery({
    queryKey: ['quiz-results', userId, quizId],
    queryFn: () => getQuizResults(userId, quizId),
    enabled: !!userId,
  });
}

/**
 * Hook to delete a quiz
 */
export function useDeleteQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuiz,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      toast.success('Quiz eliminado');
    },
    onError: () => {
      toast.error('Erro ao eliminar quiz');
    },
  });
}
