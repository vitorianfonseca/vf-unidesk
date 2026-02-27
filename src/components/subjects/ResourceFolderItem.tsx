import React, { useRef, useEffect, useState } from 'react';
import { FolderOpen, FolderPlus, Upload, MoreHorizontal, Trash2, File, ChevronRight, Edit } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export type ResourceFile = {
  id: string;
  name: string;
  url: string;
  type: string;
};

export type ResourceFolder = {
  id: string;
  name: string;
  icon: string;
  color: string;
  parentId: string | null;
  files: ResourceFile[];
  subfolders: ResourceFolder[];
};

interface ResourceFolderItemProps {
  folder: ResourceFolder;
  expanded: boolean;
  onToggle: () => void;
  selectedResourceUrl: string | undefined;
  onResourceSelect: (file: ResourceFile) => void;
  onUpload: (folderId: string) => void;
  onCreateSubfolder: (parentId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onDeleteFile: (fileId: string, parentFolderId: string | null) => void;
  onRenameFile?: (fileId: string, currentName: string) => void;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  expandedFolders: Set<string>;
  toggleFolder: (id: string) => void;
  depth?: number;
  onMoveFile?: (fileId: string, targetFolderId: string | null) => void;
}


export const ResourceFolderItem = React.memo(function ResourceFolderItem({
  folder,
  expanded,
  onToggle,
  selectedResourceUrl,
  onResourceSelect,
  onUpload,
  onCreateSubfolder,
  onDeleteFolder,
  onDeleteFile,
  onRenameFile,
  getFolderIcon,
  getFolderColor,
  expandedFolders,
  toggleFolder,
  depth = 0,
  onMoveFile,
}: ResourceFolderItemProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const FolderIcon = getFolderIcon(folder.icon || 'folder');
  const folderColorClass = getFolderColor(folder.color || 'default');

  // Animated expand/collapse
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | undefined>(expanded ? undefined : 0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!contentRef.current) return;

    if (expanded) {
      const height = contentRef.current.scrollHeight;
      setContentHeight(height);
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setContentHeight(undefined);
        setIsAnimating(false);
      }, 250);
      return () => clearTimeout(timer);
    } else {
      const height = contentRef.current.scrollHeight;
      setContentHeight(height);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setContentHeight(0);
          setIsAnimating(true);
          const timer = setTimeout(() => setIsAnimating(false), 250);
        });
      });
    }
  }, [expanded]);

  return (
    <div>
      {/* Folder row */}
      <div
        role="button"
        className={cn(
          'notion-item notion-item--folder group',
          isDragOver && 'notion-item--drag-over',
        )}
        onClick={onToggle}
        title={folder.name}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('application/resource-folder-id', folder.id);
          e.dataTransfer.effectAllowed = 'move';
          (e.currentTarget as HTMLElement).style.opacity = '0.4';
        }}
        onDragEnd={(e) => {
          (e.currentTarget as HTMLElement).style.opacity = '';
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('application/resource-file-id')) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setIsDragOver(true);
          }
        }}
        onDragEnter={(e) => {
          if (e.dataTransfer.types.includes('application/resource-file-id')) {
            e.preventDefault();
            setIsDragOver(true);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const fileId = e.dataTransfer.getData('application/resource-file-id');
          const sourceFolderId = e.dataTransfer.getData('application/resource-file-folder');
          if (fileId && sourceFolderId !== folder.id && onMoveFile) {
            onMoveFile(fileId, folder.id);
          }
        }}
      >
        <ChevronRight
          className={cn('notion-chevron', expanded && 'notion-chevron--expanded')}
        />
        {expanded ? (
          <FolderOpen
            className={cn('notion-item-icon', folderColorClass)}
          />
        ) : (
          <FolderIcon
            className={cn('notion-item-icon', folderColorClass || 'text-foreground/45')}
          />
        )}
        <span className="notion-item-title notion-folder-title">{folder.name}</span>
        <div className="notion-item-actions">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <button className="notion-action-btn" title="Mais opções">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onUpload(folder.id); }}>
                <Upload className="mr-2 h-4 w-4" />
                Carregar ficheiro
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateSubfolder(folder.id); }}>
                <FolderPlus className="mr-2 h-4 w-4" />
                Nova subpasta
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFolder(folder.id); }} className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Animated content */}
      <div
        ref={contentRef}
        className={cn(
          'notion-indent-guide overflow-hidden',
          !expanded && !isAnimating && 'hidden',
        )}
        style={{
          maxHeight: contentHeight !== undefined ? `${contentHeight}px` : undefined,
          opacity: expanded ? 1 : 0,
          transition: 'max-height 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease',
        }}
      >
        <div className="mt-0.5">
          {folder.subfolders?.map((subfolder) => (
            <ResourceFolderItem
              key={subfolder.id}
              folder={subfolder}
              expanded={expandedFolders.has(subfolder.id)}
              onToggle={() => toggleFolder(subfolder.id)}
              selectedResourceUrl={selectedResourceUrl}
              onResourceSelect={onResourceSelect}
              onUpload={onUpload}
              onCreateSubfolder={onCreateSubfolder}
              onDeleteFolder={onDeleteFolder}
              onDeleteFile={onDeleteFile}
              onRenameFile={onRenameFile}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              depth={depth + 1}
              onMoveFile={onMoveFile}
            />
          ))}
          {folder.files?.map((file) => (
            <div
              key={file.id}
              className={cn(
                'notion-item notion-item--note group/file cursor-grab active:cursor-grabbing',
                selectedResourceUrl === file.url && 'notion-item--selected',
              )}
              onClick={() => onResourceSelect(file)}
              title={file.name}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/resource-file-id', file.id);
                e.dataTransfer.setData('application/resource-file-folder', folder.id);
                e.dataTransfer.effectAllowed = 'move';
                (e.currentTarget as HTMLElement).classList.add('opacity-50');
              }}
              onDragEnd={(e) => {
                (e.currentTarget as HTMLElement).classList.remove('opacity-50');
              }}
            >
              <span className="notion-chevron-placeholder" />
              <File className="notion-item-icon" />
              <span className="notion-item-title">{file.name}</span>
              <div className="notion-item-actions">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <button className="notion-action-btn" title="Mais opções">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRenameFile?.(file.id, file.name); }}>
                      <Edit className="mr-2 h-4 w-4" />
                      Renomear
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id, folder.id); }} className="text-destructive focus:text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
          {(!folder.files || folder.files.length === 0) && (!folder.subfolders || folder.subfolders.length === 0) && (
            <div className="px-2 py-1.5 text-[12.5px] text-foreground/35">
              Pasta vazia
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
