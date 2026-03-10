import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { gradesService } from '@/services/grades.service';
import type { Grade } from '@/types/subjects';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useGrades = () => {
  const queryClient = useQueryClient();

  const { data: grades = [], isLoading, error } = useQuery({
    queryKey: ['grades'],
    queryFn: () => gradesService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    let mounted = true;
    let channel: { unsubscribe: () => void } | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      channel = gradesService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['grades'] });
      });
    });

    return () => {
      mounted = false;
      channel?.unsubscribe();
    };
  }, [queryClient]);

  // Calculate overall average
  const overallAverage = gradesService.calculateWeightedAverage(grades);

  return {
    grades,
    isLoading,
    error,
    overallAverage,
  };
};

export const useSubjectGrades = (subjectId: string) => {
  const { data: grades = [], isLoading, error } = useQuery({
    queryKey: ['grades', 'subject', subjectId],
    queryFn: () => gradesService.getBySubject(subjectId),
    enabled: !!subjectId,
  });

  // Calculate subject average
  const subjectAverage = gradesService.calculateWeightedAverage(grades);

  return {
    grades,
    isLoading,
    error,
    subjectAverage,
  };
};

export const useGrade = (id: string) => {
  return useQuery({
    queryKey: ['grades', id],
    queryFn: () => gradesService.getById(id),
    enabled: !!id,
  });
};

export const useCreateGrade = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (grade: Omit<Grade, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      gradesService.create(grade),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
      if (variables.subject_id) {
        queryClient.invalidateQueries({ queryKey: ['grades', 'subject', variables.subject_id] });
      }
    },
  });
};

export const useUpdateGrade = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Grade> }) =>
      gradesService.update(id, updates),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
      queryClient.invalidateQueries({ queryKey: ['grades', variables.id] });
      if (data.subject_id) {
        queryClient.invalidateQueries({ queryKey: ['grades', 'subject', data.subject_id] });
      }
    },
  });
};

export const useDeleteGrade = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => gradesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] });
    },
  });
};
