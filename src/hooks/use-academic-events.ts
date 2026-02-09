import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { academicEventsService, AcademicEvent } from '@/services/academic-events.service';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useAcademicEvents = () => {
  const queryClient = useQueryClient();

  const { data: events = [], isLoading, error } = useQuery({
    queryKey: ['academic-events'],
    queryFn: () => academicEventsService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    const setupSubscription = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const channel = academicEventsService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['academic-events'] });
      });

      return () => {
        channel.unsubscribe();
      };
    };

    setupSubscription();
  }, [queryClient]);

  return {
    events,
    isLoading,
    error,
  };
};

export const useAcademicEventsByDateRange = (startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ['academic-events', 'range', startDate, endDate],
    queryFn: () => academicEventsService.getByDateRange(startDate, endDate),
    enabled: !!startDate && !!endDate,
  });
};

export const useSubjectAcademicEvents = (subjectId: string) => {
  return useQuery({
    queryKey: ['academic-events', 'subject', subjectId],
    queryFn: () => academicEventsService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useAcademicEvent = (id: string) => {
  return useQuery({
    queryKey: ['academic-events', id],
    queryFn: () => academicEventsService.getById(id),
    enabled: !!id,
  });
};

export const useCreateAcademicEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (event: Omit<AcademicEvent, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      academicEventsService.create(event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
    },
  });
};

export const useUpdateAcademicEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<AcademicEvent> }) =>
      academicEventsService.update(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
      queryClient.invalidateQueries({ queryKey: ['academic-events', variables.id] });
    },
  });
};

export const useDeleteAcademicEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => academicEventsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
    },
  });
};
