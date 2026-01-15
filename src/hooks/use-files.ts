import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { filesService } from '@/services/files.service';

export const useSubjectFiles = (subjectId: string) => {
  return useQuery({
    queryKey: ['files', 'subject', subjectId],
    queryFn: () => filesService.getBySubject(subjectId),
    enabled: !!subjectId,
  });
};

export const useFolderFiles = (folderId: string) => {
  return useQuery({
    queryKey: ['files', 'folder', folderId],
    queryFn: () => filesService.getByFolder(folderId),
    enabled: !!folderId,
  });
};

export const useFile = (id: string) => {
  return useQuery({
    queryKey: ['files', id],
    queryFn: () => filesService.getById(id),
    enabled: !!id,
  });
};

export const useFileDownloadUrl = (storagePath: string) => {
  return useQuery({
    queryKey: ['files', 'download-url', storagePath],
    queryFn: () => filesService.getDownloadUrl(storagePath),
    enabled: !!storagePath,
    staleTime: 1000 * 60 * 30, // 30 minutes (URLs expire in 1 hour)
  });
};

export const useUploadFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      fileName,
      subjectId,
      folderId,
      description,
    }: {
      file: Blob;
      fileName: string;
      subjectId: string;
      folderId?: string;
      description?: string;
    }) => filesService.upload(file, fileName, subjectId, folderId, description),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['files', 'subject', data.subject_id] });
      if (data.folder_id) {
        queryClient.invalidateQueries({ queryKey: ['files', 'folder', data.folder_id] });
      }
      queryClient.invalidateQueries({ queryKey: ['subjects', data.subject_id, 'stats'] });
      // IMPORTANT: Also invalidate folder tree so files appear in the sidebar
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', data.subject_id] });
      queryClient.refetchQueries({ queryKey: ['folders', 'tree', data.subject_id] });
    },
  });
};

export const useUpdateFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      filesService.update(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['subjects', data.subject_id, 'stats'] });
    },
  });
};

export const useDeleteFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => filesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};

export const useMoveFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, folderId, position }: { id: string; folderId: string | null; position?: number }) =>
      filesService.move(id, folderId, position),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['files', 'subject', data.subject_id] });
      queryClient.invalidateQueries({ queryKey: ['files', 'folder'] });
    },
  });
};
