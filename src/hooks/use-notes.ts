import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notesService } from '@/services/notes.service';
import type { Note } from '@/types/subjects';
import type { Json } from '@/integrations/supabase/types';
import { useEffect } from 'react';

export const useSubjectNotes = (subjectId: string) => {
  return useQuery({
    queryKey: ['notes', 'subject', subjectId],
    queryFn: () => notesService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useFolderNotes = (folderId: string) => {
  return useQuery({
    queryKey: ['notes', 'folder', folderId],
    queryFn: () => notesService.getByFolder(folderId),
    enabled: !!folderId,
  });
};

export const useNote = (id: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notes', id],
    queryFn: () => notesService.getById(id),
    enabled: !!id,
  });

  // Subscribe to real-time changes
  useEffect(() => {
    if (!id) return;

    const channel = notesService.subscribeToNote(id, () => {
      queryClient.invalidateQueries({ queryKey: ['notes', id] });
    });

    return () => {
      channel.unsubscribe();
    };
  }, [id, queryClient]);

  return query;
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: Omit<Note, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      notesService.create(note),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
      if (data.folder_id) {
        await queryClient.invalidateQueries({ queryKey: ['notes', 'folder', data.folder_id] });
      }
      await queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useUpdateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Note> }) =>
      notesService.update(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.id] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useUpdateNoteContent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: Json }) =>
      notesService.updateContent(id, content),
    onSuccess: () => {
      // Invalidate all subject note queries — setQueryData can't target without subjectId here
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject'] });
    },
  });
};

export const useDeleteNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });
};

export const useTogglePinNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notesService.toggleFavorite(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.id] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
    },
  });
};

export const useMoveNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, folderId }: { id: string; folderId: string | null }) =>
      notesService.move(id, folderId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'folder'] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useSearchNotes = (subjectId: string, query: string) => {
  return useQuery({
    queryKey: ['notes', 'search', subjectId, query],
    queryFn: () => notesService.search(subjectId, query),
    enabled: !!subjectId && query.length > 2,
  });
};

export const useTrashedNotes = (subjectId: string) => {
  return useQuery({
    queryKey: ['notes', 'trash', subjectId],
    queryFn: () => notesService.getTrashed(subjectId),
    enabled: !!subjectId,
  });
};

export const useRestoreNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      notesService.restore(id),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'trash', variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });
};

export const usePermanentDeleteNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      notesService.permanentDelete(id),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes', 'trash', variables.subjectId] });
    },
  });
};
