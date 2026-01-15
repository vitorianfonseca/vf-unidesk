import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { foldersService } from '@/services/folders.service';
import type { Folder } from '@/types/subjects';

export const useFolders = (subjectId: string) => {
  return useQuery({
    queryKey: ['folders', subjectId],
    queryFn: () => foldersService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useFolderTree = (subjectId: string) => {
  return useQuery({
    queryKey: ['folders', 'tree', subjectId],
    queryFn: () => foldersService.getFolderTree(subjectId),
    enabled: !!subjectId,
  });
};

export const useFolder = (id: string) => {
  return useQuery({
    queryKey: ['folders', id],
    queryFn: () => foldersService.getById(id),
    enabled: !!id,
  });
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (folder: Omit<Folder, 'id' | 'created_at' | 'updated_at'>) =>
      foldersService.create(folder),
    onSuccess: async (data) => {
      // Invalidate and refetch to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ['folders', data.subject_id] });
      await queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
      await queryClient.refetchQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useUpdateFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Folder> }) =>
      foldersService.update(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useDeleteFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => foldersService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });
};

export const useMoveFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, parentFolderId, position }: { id: string; parentFolderId: string | null; position?: number }) =>
      foldersService.move(id, parentFolderId, position),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['folders', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};
