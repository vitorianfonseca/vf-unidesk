import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subjectsService } from '@/services/subjects.service';
import type { Subject } from '@/types/subjects';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useSubjects = () => {
  const queryClient = useQueryClient();

  const { data: subjects, isLoading, error } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => subjectsService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    let mounted = true;
    let channel: { unsubscribe: () => void } | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      channel = subjectsService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['subjects'] });
      });
    });

    return () => {
      mounted = false;
      channel?.unsubscribe();
    };
  }, [queryClient]);

  return {
    subjects,
    isLoading,
    error,
  };
};

export const useSubject = (id: string) => {
  return useQuery({
    queryKey: ['subjects', id],
    queryFn: () => subjectsService.getById(id),
    enabled: !!id,
  });
};

export const useSubjectBySlug = (slug: string) => {
  return useQuery({
    queryKey: ['subjects', 'slug', slug],
    queryFn: () => subjectsService.getBySlug(slug),
    enabled: !!slug,
  });
};

export const useSubjectByCode = (code: string) => {
  return useQuery({
    queryKey: ['subjects', 'code', code],
    queryFn: () => subjectsService.getByCode(code),
    enabled: !!code,
  });
};

export const useSubjectStats = (id: string) => {
  return useQuery({
    queryKey: ['subjects', id, 'stats'],
    queryFn: () => subjectsService.getStats(id),
    enabled: !!id,
  });
};

export const useCreateSubject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subject: Omit<Subject, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'slug'>) =>
      subjectsService.create(subject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};

export const useUpdateSubject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Subject> }) =>
      subjectsService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      queryClient.invalidateQueries({ queryKey: ['subjects', variables.id] });
    },
  });
};

export const useDeleteSubject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => subjectsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};
