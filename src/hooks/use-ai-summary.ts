import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiProvider } from '@/services/ai/ai-provider.service';
import {
  createSummary,
  getSummariesByNote,
  getLatestSummary,
  deleteSummary,
} from '@/services/ai/summaries.service';
import type { SummaryOptions } from '@/types/ai.types';
import { toast } from 'sonner';

/**
 * Hook to fetch summaries for a note
 */
export function useSummaries(noteId: string) {
  return useQuery({
    queryKey: ['summaries', noteId],
    queryFn: () => getSummariesByNote(noteId),
    enabled: !!noteId,
  });
}

/**
 * Hook to generate a new summary
 */
export function useGenerateSummary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      noteId,
      noteContent,
      options,
    }: {
      noteId: string;
      noteContent: string;
      options: SummaryOptions;
    }) => {
      // Check if summary already exists with these options
      const existing = await getLatestSummary(noteId, options);
      if (existing) {
        return existing;
      }

      // Generate new summary with AI
      const summaryContent = await aiProvider.generateSummary(noteContent, options);

      // Save to database
      return await createSummary({
        noteId,
        content: summaryContent,
        style: options.style,
        length: options.length,
      });
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['summaries', variables.noteId] });
      toast.success('Resumo gerado com sucesso!');
    },
    onError: () => {
      toast.error('Erro ao gerar resumo. Tenta novamente.');
    },
  });
}

/**
 * Hook to delete a summary
 */
export function useDeleteSummary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSummary,
    onSuccess: (_, summaryId) => {
      queryClient.invalidateQueries({ queryKey: ['summaries'] });
      toast.success('Resumo eliminado');
    },
    onError: () => {
      toast.error('Erro ao eliminar resumo');
    },
  });
}
