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
    mutationFn: (folder: Omit<Folder, 'id' | 'created_at' | 'updated_at' | 'user_id'>) =>
      foldersService.create(folder),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['folders', data.subject_id] });
      await queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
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
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      foldersService.delete(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['folders', variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', variables.subjectId] });
    },
  });
};

export const useMoveFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, parentId }: { id: string; parentId: string | null }) =>
      foldersService.move(id, parentId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['folders', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};
