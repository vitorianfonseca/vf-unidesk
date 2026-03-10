import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { examsService } from '@/services/exams.service';
import type { Exam } from '@/types/subjects';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useExams = () => {
  const queryClient = useQueryClient();

  const { data: exams = [], isLoading, error } = useQuery({
    queryKey: ['exams'],
    queryFn: () => examsService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    let mounted = true;
    let channel: { unsubscribe: () => void } | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      channel = examsService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['exams'] });
      });
    });

    return () => {
      mounted = false;
      channel?.unsubscribe();
    };
  }, [queryClient]);

  return {
    exams,
    isLoading,
    error,
  };
};

export const useExam = (id: string) => {
  return useQuery({
    queryKey: ['exams', id],
    queryFn: () => examsService.getById(id),
    enabled: !!id,
  });
};

export const useSubjectExams = (subjectId: string) => {
  return useQuery({
    queryKey: ['exams', 'subject', subjectId],
    queryFn: () => examsService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useUpcomingExams = () => {
  return useQuery({
    queryKey: ['exams', 'upcoming'],
    queryFn: () => examsService.getUpcoming(),
  });
};

export const useCreateExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (exam: Omit<Exam, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      examsService.create(exam),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
};

export const useUpdateExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Exam> }) =>
      examsService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exams', variables.id] });
    },
  });
};

export const useMarkExamCompleted = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, grade }: { id: string; grade?: number }) =>
      examsService.markCompleted(id, grade),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exams', variables.id] });
    },
  });
};

export const useDeleteExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => examsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
};
