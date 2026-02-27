import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourceFoldersService } from '@/services/resource-folders.service';

export const useResourceFolders = (subjectId: string) => {
  return useQuery({
    queryKey: ['resource-folders', subjectId],
    queryFn: () => resourceFoldersService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useCreateResourceFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      subject_id: string;
      parent_id?: string | null;
      name: string;
      icon?: string;
      color?: string;
    }) => resourceFoldersService.createFolder(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subject_id] });
    },
  });
};

export const useDeleteResourceFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourceFoldersService.deleteFolder(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useCreateResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      subject_id: string;
      folder_id?: string | null;
      name: string;
      url: string;
      file_type?: string;
    }) => resourceFoldersService.createFile(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subject_id] });
    },
  });
};

export const useCreateResourceFiles = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subjectId, files }: {
      subjectId: string;
      files: Array<{
        subject_id: string;
        folder_id?: string | null;
        name: string;
        url: string;
        file_type?: string;
      }>;
    }) => resourceFoldersService.createFiles(files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useRenameResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name, subjectId }: { id: string; name: string; subjectId: string }) =>
      resourceFoldersService.renameFile(id, name),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useMoveResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, targetFolderId, subjectId }: { id: string; targetFolderId: string | null; subjectId: string }) =>
      resourceFoldersService.moveFile(id, targetFolderId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useDeleteResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourceFoldersService.deleteFile(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useMigrateResources = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subjectId, folders, rootFiles }: {
      subjectId: string;
      folders: any[];
      rootFiles: any[];
    }) => resourceFoldersService.migrateFromLocalStorage(subjectId, folders, rootFiles),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
    },
  });
};

export const useTrashedResourceFiles = (subjectId: string) => {
  return useQuery({
    queryKey: ['resource-files', 'trash', subjectId],
    queryFn: () => resourceFoldersService.getTrashedFiles(subjectId),
    enabled: !!subjectId,
  });
};

export const useRestoreResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourceFoldersService.restoreFile(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-folders', variables.subjectId] });
      queryClient.invalidateQueries({ queryKey: ['resource-files', 'trash', variables.subjectId] });
    },
  });
};

export const usePermanentDeleteResourceFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, subjectId }: { id: string; subjectId: string }) =>
      resourceFoldersService.permanentDeleteFile(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', 'trash', variables.subjectId] });
    },
  });
};
