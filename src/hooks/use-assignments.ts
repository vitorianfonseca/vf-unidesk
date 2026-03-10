import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assignmentsService } from '@/services/assignments.service';
import type { Assignment, AssignmentStatus } from '@/types/subjects';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useAssignments = () => {
  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading, error } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => assignmentsService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    let mounted = true;
    let channel: { unsubscribe: () => void } | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      channel = assignmentsService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['assignments'] });
      });
    });

    return () => {
      mounted = false;
      channel?.unsubscribe();
    };
  }, [queryClient]);

  return {
    assignments,
    isLoading,
    error,
  };
};

export const useAssignment = (id: string) => {
  return useQuery({
    queryKey: ['assignments', id],
    queryFn: () => assignmentsService.getById(id),
    enabled: !!id,
  });
};

export const useSubjectAssignments = (subjectId: string) => {
  return useQuery({
    queryKey: ['assignments', 'subject', subjectId],
    queryFn: () => assignmentsService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const usePendingAssignments = () => {
  return useQuery({
    queryKey: ['assignments', 'pending'],
    queryFn: () => assignmentsService.getPending(),
  });
};

export const useCreateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assignment: Omit<Assignment, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      assignmentsService.create(assignment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
    },
  });
};

export const useUpdateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Assignment> }) =>
      assignmentsService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['assignments', variables.id] });
    },
  });
};

export const useUpdateAssignmentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AssignmentStatus }) =>
      assignmentsService.updateStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['assignments', variables.id] });
    },
  });
};

export const useDeleteAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => assignmentsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
    },
  });
};
