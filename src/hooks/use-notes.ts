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

export const useNoteCollaborators = (noteId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notes', noteId, 'collaborators'],
    queryFn: () => notesService.getCollaborators(noteId),
    enabled: !!noteId,
  });

  // Subscribe to presence changes
  useEffect(() => {
    if (!noteId) return;

    const channel = notesService.subscribeToPresence(noteId, () => {
      queryClient.invalidateQueries({ queryKey: ['notes', noteId, 'collaborators'] });
    });

    return () => {
      channel.unsubscribe();
    };
  }, [noteId, queryClient]);

  return query;
};

export const useNoteVersions = (noteId: string, limit = 10) => {
  return useQuery({
    queryKey: ['notes', noteId, 'versions', limit],
    queryFn: () => notesService.getVersions(noteId, limit),
    enabled: !!noteId,
  });
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note: Omit<Note, 'id' | 'created_at' | 'updated_at' | 'last_edited_at' | 'created_by' | 'updated_by'>) =>
      notesService.create(note),
    onSuccess: async (data) => {
      // Invalidate notes queries
      await queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
      if (data.folder_id) {
        await queryClient.invalidateQueries({ queryKey: ['notes', 'folder', data.folder_id] });
      }
      // IMPORTANT: Also invalidate folder tree so notes appear in the sidebar
      await queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
      await queryClient.refetchQueries({ queryKey: ['folders', 'tree', data.subject_id] });
      // Invalidate stats
      await queryClient.invalidateQueries({ queryKey: ['subjects', data.subject_id, 'stats'] });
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
    },
  });
};

export const useUpdateNoteContent = () => {
  return useMutation({
    mutationFn: ({ id, content }: { id: string; content: Json }) =>
      notesService.updateContent(id, content),
    // Don't invalidate queries on every content update to avoid performance issues
    // The real-time subscription will handle updates
  });
};

export const useDeleteNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};

export const useTogglePinNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notesService.togglePin(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.id] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
    },
  });
};

export const useMoveNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, folderId, position }: { id: string; folderId: string | null; position?: number }) =>
      notesService.move(id, folderId, position),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['notes', 'folder'] });
    },
  });
};

export const useAddNoteCollaborator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, userId, role }: { noteId: string; userId: string; role?: 'owner' | 'editor' | 'viewer' }) =>
      notesService.addCollaborator(noteId, userId, role),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.note_id, 'collaborators'] });
    },
  });
};

export const useUpdateCollaboratorRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, userId, role }: { noteId: string; userId: string; role: 'owner' | 'editor' | 'viewer' }) =>
      notesService.updateCollaboratorRole(noteId, userId, role),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.note_id, 'collaborators'] });
    },
  });
};

export const useRemoveCollaborator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, userId }: { noteId: string; userId: string }) =>
      notesService.removeCollaborator(noteId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes', variables.noteId, 'collaborators'] });
    },
  });
};

export const useRestoreNoteVersion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, versionId }: { noteId: string; versionId: string }) =>
      notesService.restoreVersion(noteId, versionId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['notes', data.id] });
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
