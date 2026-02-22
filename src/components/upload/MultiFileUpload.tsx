import { useState, useRef, useCallback } from 'react';
import { Upload, X, File, Loader2, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface FileUploadItem {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  url?: string;
  error?: string;
}

interface MultiFileUploadProps {
  subjectId: string;
  targetFolderId?: string | null;
  onUploadComplete: (files: { name: string; url: string; type: string }[]) => void;
  onClose?: () => void;
  maxFileSize?: number; // in bytes
  acceptedTypes?: string[];
}

const DEFAULT_MAX_SIZE = 50 * 1024 * 1024; // 50MB
const DEFAULT_ACCEPTED_TYPES = ['.pdf', '.ppt', '.pptx', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.jpg', '.jpeg', '.png'];

export function MultiFileUpload({
  subjectId,
  targetFolderId,
  onUploadComplete,
  onClose,
  maxFileSize = DEFAULT_MAX_SIZE,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
}: MultiFileUploadProps) {
  const [files, setFiles] = useState<FileUploadItem[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize) {
      return `Ficheiro muito grande (máx: ${formatFileSize(maxFileSize)})`;
    }
    const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (!acceptedTypes.includes(ext)) {
      return `Tipo de ficheiro não suportado`;
    }
    return null;
  };

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const filesToAdd: FileUploadItem[] = [];

    Array.from(newFiles).forEach((file) => {
      // Check if already added
      if (files.some(f => f.file.name === file.name && f.file.size === file.size)) {
        return;
      }

      const error = validateFile(file);
      filesToAdd.push({
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
        file,
        progress: 0,
        status: error ? 'error' : 'pending',
        error: error || undefined,
      });
    });

    setFiles(prev => [...prev, ...filesToAdd]);
  }, [files, maxFileSize, acceptedTypes]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      addFiles(e.target.files);
    }
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const uploadFiles = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setIsUploading(true);
    const uploadedFiles: { name: string; url: string; type: string }[] = [];

    for (const fileItem of pendingFiles) {
      setFiles(prev => prev.map(f =>
        f.id === fileItem.id ? { ...f, status: 'uploading' as const } : f
      ));

      try {
        const fileExt = fileItem.file.name.split('.').pop();
        const timestamp = Date.now();
        const randomId = Math.random().toString(36).substring(2, 8);
        const fileName = `${subjectId}/${timestamp}-${randomId}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('resources')
          .upload(fileName, fileItem.file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('resources')
          .getPublicUrl(fileName);

        setFiles(prev => prev.map(f =>
          f.id === fileItem.id
            ? { ...f, status: 'completed' as const, progress: 100, url: publicUrl }
            : f
        ));

        uploadedFiles.push({
          name: fileItem.file.name,
          url: publicUrl,
          type: fileExt || 'file',
        });
      } catch (error) {
        logger.error('Upload error', error);
        setFiles(prev => prev.map(f =>
          f.id === fileItem.id
            ? { ...f, status: 'error' as const, error: 'Erro ao carregar' }
            : f
        ));
      }
    }

    setIsUploading(false);

    if (uploadedFiles.length > 0) {
      toast.success(`${uploadedFiles.length} ficheiro(s) carregado(s)!`);
      onUploadComplete(uploadedFiles);
    }
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const completedCount = files.filter(f => f.status === 'completed').length;
  const errorCount = files.filter(f => f.status === 'error').length;

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'ppt':
      case 'pptx': return '📊';
      case 'xls':
      case 'xlsx': return '📈';
      case 'jpg':
      case 'jpeg':
      case 'png': return '🖼️';
      default: return '📎';
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-secondary/30"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />

        <Upload className={cn(
          "h-10 w-10 mx-auto mb-3 transition-colors",
          isDragActive ? "text-primary" : "text-muted-foreground"
        )} />

        <p className="text-sm font-medium">
          {isDragActive ? "Larga os ficheiros aqui" : "Arrasta ficheiros ou clica para selecionar"}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Máx: {formatFileSize(maxFileSize)} por ficheiro
        </p>
        <p className="text-xs text-muted-foreground">
          Tipos: PDF, Word, PowerPoint, Excel, Imagens
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {files.length} ficheiro(s) selecionado(s)
              {completedCount > 0 && ` • ${completedCount} carregado(s)`}
              {errorCount > 0 && ` • ${errorCount} com erro`}
            </span>
            {files.length > 0 && !isUploading && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFiles([])}
                className="text-xs h-6"
              >
                Limpar tudo
              </Button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2">
            {files.map((fileItem) => (
              <div
                key={fileItem.id}
                className={cn(
                  "flex items-center gap-3 p-2 rounded-md border",
                  fileItem.status === 'error' && "border-destructive/50 bg-destructive/5",
                  fileItem.status === 'completed' && "border-green-500/50 bg-green-500/5",
                  (fileItem.status === 'pending' || fileItem.status === 'uploading') && "border-border"
                )}
              >
                <span className="text-lg">{getFileIcon(fileItem.file.name)}</span>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{fileItem.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(fileItem.file.size)}
                    {fileItem.error && (
                      <span className="text-destructive ml-2">{fileItem.error}</span>
                    )}
                  </p>
                  {fileItem.status === 'uploading' && (
                    <Progress value={50} className="h-1 mt-1" />
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {fileItem.status === 'uploading' && (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  )}
                  {fileItem.status === 'completed' && (
                    <Check className="h-4 w-4 text-green-500" />
                  )}
                  {fileItem.status === 'error' && (
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  )}
                  {!isUploading && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => removeFile(fileItem.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 justify-end">
        {onClose && (
          <Button variant="ghost" onClick={onClose} disabled={isUploading}>
            Cancelar
          </Button>
        )}
        <Button
          onClick={uploadFiles}
          disabled={pendingCount === 0 || isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              A carregar...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Carregar {pendingCount > 0 && `(${pendingCount})`}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
