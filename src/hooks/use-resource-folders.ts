import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourcesService } from '@/services/resource-folders.service';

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
      files: Array<{ subject_id: string; name: string; url: string; file_type?: string }>;
    }) => resourcesService.createFiles(files),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resource-files', variables.subjectId] });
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
