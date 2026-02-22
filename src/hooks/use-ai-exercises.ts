import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiProvider } from '@/services/ai/ai-provider.service';
import {
  createExercises,
  getExercisesBySubject,
  getExerciseById,
  saveExerciseAttempt,
  getExerciseAttempts,
  deleteExercise,
} from '@/services/ai/exercises.service';
import type { ExerciseOptions } from '@/types/ai.types';
import { toast } from 'sonner';

/**
 * Hook to fetch exercises for a subject
 */
export function useExercises(subjectId: string) {
  return useQuery({
    queryKey: ['exercises', subjectId],
    queryFn: () => getExercisesBySubject(subjectId),
    enabled: !!subjectId,
  });
}

/**
 * Hook to fetch a single exercise
 */
export function useExercise(exerciseId: string) {
  return useQuery({
    queryKey: ['exercise', exerciseId],
    queryFn: () => getExerciseById(exerciseId),
    enabled: !!exerciseId,
  });
}

/**
 * Hook to generate exercises
 */
export function useGenerateExercises() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      subjectId,
      context,
      options,
    }: {
      subjectId: string;
      context: string;
      options: ExerciseOptions;
    }) => {
      // Generate exercises with AI (with RAG if enabled)
      const exercises = await aiProvider.generateExercises(context, options);

      // Set subjectId
      exercises.forEach((ex) => {
        ex.subjectId = subjectId;
      });

      // Save to database
      return await createExercises(exercises);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['exercises', variables.subjectId] });
      toast.success(`${data.length} exercício(s) gerado(s) com sucesso!`);
    },
    onError: () => {
      toast.error('Erro ao gerar exercícios. Tenta novamente.');
    },
  });
}

/**
 * Hook to submit exercise solution and get AI feedback
 */
export function useSubmitExercise() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      exerciseId,
      userId,
      exercise,
      userSolution,
    }: {
      exerciseId: string;
      userId: string;
      exercise: any;
      userSolution: string;
    }) => {
      // Get AI feedback
      const feedback = await aiProvider.provideFeedback(exercise, userSolution);

      // Determine if correct (simple check - can be improved)
      const isCorrect = feedback.includes('correta') || feedback.includes('correto');

      // Save attempt
      return await saveExerciseAttempt(exerciseId, userId, userSolution, isCorrect, feedback);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['exercise-attempts', variables.userId] });
      if (data.isCorrect) {
        toast.success('Resposta correta! 🎉');
      } else {
        toast.info('Resposta submetida. Vê o feedback da IA.');
      }
    },
    onError: () => {
      toast.error('Erro ao submeter solução');
    },
  });
}

/**
 * Hook to fetch exercise attempts
 */
export function useExerciseAttempts(userId: string, exerciseId?: string) {
  return useQuery({
    queryKey: ['exercise-attempts', userId, exerciseId],
    queryFn: () => getExerciseAttempts(userId, exerciseId),
    enabled: !!userId,
  });
}

/**
 * Hook to delete an exercise
 */
export function useDeleteExercise() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExercise,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Exercício eliminado');
    },
    onError: () => {
      toast.error('Erro ao eliminar exercício');
    },
  });
}
