import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourcesService } from '@/services/resource-folders.service';
import type { ResourceFile } from '@/services/resource-folders.service';

export const useResourceFolders = (subjectId: string) => {
  return useQuery({
    queryKey: ['resource-folders', subjectId],
    queryFn: () => resourcesService.getFolders(subjectId),
    enabled: !!subjectId,
  });
};

export const useCreateResourceFolder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId, name, parentId }: { subjectId: string; name: string; parentId?: string | null }): Promise<string> =>
      resourcesService.createFolder(subjectId, name, parentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useRenameResourceFolder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, subjectId }: { id: string; name: string; subjectId: string }) =>
      resourcesService.renameFolder(id, name),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useDeleteResourceFolder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourcesService.deleteFolder(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
    },
  });
};

export const useMoveResourceFileToFolder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ fileId, folderId, subjectId }: { fileId: string; folderId: string | null; subjectId: string }) =>
      resourcesService.moveFileToFolder(fileId, folderId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
    },
  });
};

export const useResourceFiles = (subjectId: string) => {
  return useQuery({
    queryKey: ['resource-files', subjectId],
    queryFn: () => resourcesService.getFiles(subjectId),
    enabled: !!subjectId,
  });
};

export const useCreateResourceFiles = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId, files }: {
      subjectId: string;
      files: Array<{ subject_id: string; name: string; url: string; file_type?: string; position?: number; folder_id?: string | null }>;
    }) => resourcesService.createFiles(files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
    },
  });
};

export const useRenameResourceFile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, subjectId }: { id: string; name: string; subjectId: string }) =>
      resourcesService.renameFile(id, name),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
    },
  });
};

export const useReorderResourceFiles = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ updates, subjectId }: {
      updates: Array<{ id: string; position: number }>;
      subjectId: string;
    }) => resourcesService.reorderFiles(updates),
    // Optimistic update: set new order immediately in the cache
    onMutate: async ({ updates, subjectId }) => {
      await queryClient.cancelQueries({ queryKey: ['resource-files', subjectId] });
      const previous = queryClient.getQueryData<ResourceFile[]>(['resource-files', subjectId]);
      if (previous) {
        const posMap = new Map(updates.map(u => [u.id, u.position]));
        const reordered = [...previous]
          .map(f => ({ ...f, position: posMap.get(f.id) ?? f.position }))
          .sort((a, b) => a.position - b.position);
        queryClient.setQueryData(['resource-files', subjectId], reordered);
      }
      return { previous };
    },
    onError: (_err, { subjectId }, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(['resource-files', subjectId], ctx.previous);
      }
    },
    onSettled: (_, __, { subjectId }) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', subjectId] });
    },
  });
};

export const useDeleteResourceFile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourcesService.deleteFile(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
    },
  });
};
