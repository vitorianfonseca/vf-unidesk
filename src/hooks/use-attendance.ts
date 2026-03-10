import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceService, Attendance } from '@/services/attendance.service';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useAttendance = () => {
  const queryClient = useQueryClient();

  const { data: records = [], isLoading, error } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => attendanceService.getAll(),
  });

  // Subscribe to real-time changes
  useEffect(() => {
    let mounted = true;
    let channel: { unsubscribe: () => void } | null = null;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted || !user) return;
      channel = attendanceService.subscribeToChanges(user.id, () => {
        queryClient.invalidateQueries({ queryKey: ['attendance'] });
      });
    });

    return () => {
      mounted = false;
      channel?.unsubscribe();
    };
  }, [queryClient]);

  return {
    records,
    isLoading,
    error,
  };
};

export const useSubjectAttendance = (subjectId: string) => {
  const { data: records = [], isLoading, error } = useQuery({
    queryKey: ['attendance', 'subject', subjectId],
    queryFn: () => attendanceService.getBySubject(subjectId),
    enabled: !!subjectId,
  });

  // Calculate stats for this subject
  const stats = attendanceService.calculateStats(records);

  return {
    records,
    isLoading,
    error,
    stats,
  };
};

export const useAttendanceRecord = (id: string) => {
  return useQuery({
    queryKey: ['attendance', id],
    queryFn: () => attendanceService.getById(id),
    enabled: !!id,
  });
};

export const useCreateAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attendance: Omit<Attendance, 'id' | 'created_at' | 'user_id'>) =>
      attendanceService.create(attendance),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'subject', variables.subject_id] });
    },
  });
};

export const useUpdateAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Attendance> }) =>
      attendanceService.update(id, updates),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', variables.id] });
      if (data.subject_id) {
        queryClient.invalidateQueries({ queryKey: ['attendance', 'subject', data.subject_id] });
      }
    },
  });
};

export const useDeleteAttendance = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => attendanceService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};
