import { useState } from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText, StickyNote, MoreVertical, Plus, Trash2, Edit, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useFileDownloadUrl } from '@/hooks/use-files';
import type { FolderTree as FolderTreeType, File as FileType, Note } from '@/types/subjects';

interface FolderTreeProps {
  tree: FolderTreeType[];
  activeFolderId?: string;
  onFolderClick?: (folderId: string) => void;
  onFileClick?: (file: FileType) => void;
  onNoteClick?: (note: Note) => void;
  onCreateFolder?: (parentId?: string) => void;
  onCreateNote?: (folderId?: string) => void;
  onUploadFile?: (folderId?: string) => void;
  onDeleteFolder?: (folderId: string) => void;
  onDeleteFile?: (fileId: string) => void;
  onDeleteNote?: (noteId: string) => void;
  onRenameFolder?: (folderId: string) => void;
  className?: string;
}

export function FolderTree({
  tree,
  activeFolderId,
  onFolderClick,
  onFileClick,
  onNoteClick,
  onCreateFolder,
  onCreateNote,
  onUploadFile,
  onDeleteFolder,
  onDeleteFile,
  onDeleteNote,
  onRenameFolder,
  className,
}: FolderTreeProps) {
  return (
    <div className={cn('space-y-1', className)}>
      {tree.map((folder) => (
        <FolderItem
          key={folder.id}
          folder={folder}
          activeFolderId={activeFolderId}
          onFolderClick={onFolderClick}
          onFileClick={onFileClick}
          onNoteClick={onNoteClick}
          onCreateFolder={onCreateFolder}
          onCreateNote={onCreateNote}
          onUploadFile={onUploadFile}
          onDeleteFolder={onDeleteFolder}
          onDeleteFile={onDeleteFile}
          onDeleteNote={onDeleteNote}
          onRenameFolder={onRenameFolder}
        />
      ))}
    </div>
  );
}

interface FolderItemProps {
  folder: FolderTreeType;
  level?: number;
  activeFolderId?: string;
  onFolderClick?: (folderId: string) => void;
  onFileClick?: (file: FileType) => void;
  onNoteClick?: (note: Note) => void;
  onCreateFolder?: (parentId?: string) => void;
  onCreateNote?: (folderId?: string) => void;
  onUploadFile?: (folderId?: string) => void;
  onDeleteFolder?: (folderId: string) => void;
  onDeleteFile?: (fileId: string) => void;
  onDeleteNote?: (noteId: string) => void;
  onRenameFolder?: (folderId: string) => void;
}

function FolderItem({
  folder,
  level = 0,
  activeFolderId,
  onFolderClick,
  onFileClick,
  onNoteClick,
  onCreateFolder,
  onCreateNote,
  onUploadFile,
  onDeleteFolder,
  onDeleteFile,
  onDeleteNote,
  onRenameFolder,
}: FolderItemProps) {
  const hasChildren = folder.children.length > 0 || folder.files.length > 0 || folder.notes.length > 0;
  // Auto-expand folders that have content
  const [isExpanded, setIsExpanded] = useState(hasChildren);
  const isActive = activeFolderId === folder.id;

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent/50 cursor-pointer group transition-colors',
          isActive && 'bg-accent/30'
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
      >
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-0 h-auto hover:bg-transparent"
          disabled={!hasChildren}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )
          ) : (
            <div className="w-4" />
          )}
        </button>

        {isExpanded ? (
          <FolderOpen className="h-4 w-4 text-primary" />
        ) : (
          <Folder className="h-4 w-4 text-muted-foreground" />
        )}

        <span
          className="flex-1 text-sm font-medium"
          onClick={() => {
            setIsExpanded(!isExpanded);
            onFolderClick?.(folder.id);
          }}
        >
          {folder.name}
        </span>

        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onCreateFolder?.(folder.id)}>
                <Plus className="mr-2 h-4 w-4" />
                Nova pasta
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateNote?.(folder.id)}>
                <StickyNote className="mr-2 h-4 w-4" />
                Nova nota
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onUploadFile?.(folder.id)}>
                <FileText className="mr-2 h-4 w-4" />
                Upload ficheiro
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRenameFolder?.(folder.id)}>
                <Edit className="mr-2 h-4 w-4" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDeleteFolder?.(folder.id)}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-1 space-y-1">
          {/* Render child folders */}
          {folder.children.map((child) => (
            <FolderItem
              key={child.id}
              folder={child}
              level={level + 1}
              activeFolderId={activeFolderId}
              onFolderClick={onFolderClick}
              onFileClick={onFileClick}
              onNoteClick={onNoteClick}
              onCreateFolder={onCreateFolder}
              onCreateNote={onCreateNote}
              onUploadFile={onUploadFile}
              onDeleteFolder={onDeleteFolder}
              onDeleteFile={onDeleteFile}
              onDeleteNote={onDeleteNote}
              onRenameFolder={onRenameFolder}
            />
          ))}

          {/* Render notes */}
          {folder.notes.map((note) => (
            <div
              key={note.id}
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent/50 cursor-pointer group transition-colors"
              style={{ paddingLeft: `${(level + 1) * 1.5 + 0.75}rem` }}
              onClick={() => onNoteClick?.(note)}
            >
              <div className="w-4" />
              <StickyNote className="h-4 w-4 text-yellow-500" />
              <span className="flex-1 text-sm truncate">{note.title}</span>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote?.(note.id);
                      }}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}

          {/* Render files */}
          {folder.files.map((file) => (
            <FileItem
              key={file.id}
              file={file}
              level={level + 1}
              onFileClick={onFileClick}
              onDeleteFile={onDeleteFile}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FileItemProps {
  file: FileType;
  level: number;
  onFileClick?: (file: FileType) => void;
  onDeleteFile?: (fileId: string) => void;
}

function FileItem({ file, level, onFileClick, onDeleteFile }: FileItemProps) {
  const { data: downloadUrl } = useFileDownloadUrl(file.storage_path);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloadUrl) {
      window.open(downloadUrl, '_blank');
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accent/50 cursor-pointer group transition-colors"
      style={{ paddingLeft: `${level * 1.5 + 0.75}rem` }}
      onClick={() => onFileClick?.(file)}
    >
      <div className="w-4" />
      <FileText className="h-4 w-4 text-blue-500" />
      <span className="flex-1 text-sm truncate">{file.name}</span>
      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreVertical className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFile?.(file.id);
              }}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
