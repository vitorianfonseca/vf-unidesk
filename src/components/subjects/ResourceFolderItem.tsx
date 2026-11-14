import React, { useEffect, useRef } from 'react';
import { ChevronRight, Edit, Folder, FolderOpen, FolderPlus, MoreHorizontal, Plus, Trash2, Upload } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { ResourceItem } from './ResourcesTab';
import type { ResourceFile, ResourceFolder } from '@/services/resource-folders.service';

export type ResourceFolderNode = ResourceFolder & { children: ResourceFolderNode[] };

interface ResourceFolderItemProps {
  folder: ResourceFolderNode;
  allFiles: ResourceFile[];
  allFolders: ResourceFolder[];
  expandedFolders: Set<string>;
  onToggle: (id: string) => void;
  onExpand: (id: string) => void;
  selectedFileId: string | null;
  onSelectFile: (id: string | null) => void;
  renamingFileId: string | null;
  renameFileValue: string;
  onRenameFileStart: (file: ResourceFile) => void;
  onRenameFileChange: (v: string) => void;
  onRenameFileCommit: (fileId: string, originalName: string) => void;
  onDeleteFile: (file: ResourceFile) => void;
  onMoveFileToFolder: (fileId: string, folderId: string | null) => void;
  folderDragOverId: string | null;
  onFolderDragOver: (folderId: string) => void;
  onFolderDragLeave: () => void;
  onFolderDrop: (folderId: string, fileId: string) => void;
  onRenameFolder: (folder: ResourceFolder) => void;
  onDeleteFolder: (folder: ResourceFolder) => void;
  onCreateSubfolder: (parentId: string) => void;
  onUpload?: () => void;
}

export const ResourceFolderItem = React.memo(function ResourceFolderItem({
  folder,
  allFiles,
  allFolders,
  expandedFolders,
  onToggle,
  onExpand,
  selectedFileId,
  onSelectFile,
  renamingFileId,
  renameFileValue,
  onRenameFileStart,
  onRenameFileChange,
  onRenameFileCommit,
  onDeleteFile,
  onMoveFileToFolder,
  folderDragOverId,
  onFolderDragOver,
  onFolderDragLeave,
  onFolderDrop,
  onRenameFolder,
  onDeleteFolder,
  onCreateSubfolder,
  onUpload,
}: ResourceFolderItemProps) {
  const folderFiles = allFiles.filter(f => f.folder_id === folder.id);
  const isExpanded = expandedFolders.has(folder.id);
  const hasChildren = folderFiles.length > 0 || folder.children.length > 0;

  // Native event listeners bypass React's synthetic event delegation,
  // guaranteeing preventDefault/stopPropagation work correctly for drag-and-drop.
  const outerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef({ onFolderDragOver, onFolderDragLeave, onFolderDrop, onExpand, folder });
  cbRef.current = { onFolderDragOver, onFolderDragLeave, onFolderDrop, onExpand, folder };

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types || !Array.from(e.dataTransfer.types).includes('application/resource-id')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      cbRef.current.onFolderDragOver(cbRef.current.folder.id);
    };
    const onDragLeave = (e: DragEvent) => {
      if (!outerRef.current?.contains(e.relatedTarget as Node)) cbRef.current.onFolderDragLeave();
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      cbRef.current.onFolderDragLeave();
      const fileId = e.dataTransfer?.getData('application/resource-id') ?? '';
      cbRef.current.onFolderDrop(cbRef.current.folder.id, fileId);
      cbRef.current.onExpand(cbRef.current.folder.id);
    };

    el.addEventListener('dragover', onDragOver);
    el.addEventListener('dragleave', onDragLeave);
    el.addEventListener('drop', onDrop);
    return () => {
      el.removeEventListener('dragover', onDragOver);
      el.removeEventListener('dragleave', onDragLeave);
      el.removeEventListener('drop', onDrop);
    };
  }, []); // stable — all callbacks accessed via cbRef

  const sharedItemProps = (file: ResourceFile) => ({
    file,
    isSelected: selectedFileId === file.id,
    isRenaming: renamingFileId === file.id,
    renameValue: renameFileValue,
    onSelect: () => onSelectFile(file.id === selectedFileId ? null : file.id),
    onRenameStart: () => onRenameFileStart(file),
    onRenameChange: onRenameFileChange,
    onRenameCommit: () => onRenameFileCommit(file.id, file.name),
    onDelete: () => onDeleteFile(file),
    onMoveToFolder: (folderId: string | null) => onMoveFileToFolder(file.id, folderId),
    folders: allFolders,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.setData('application/resource-id', file.id);
      e.dataTransfer.effectAllowed = 'move';
      (e.currentTarget as HTMLElement).style.opacity = '0.4';
    },
    onDragEnd: (e: React.DragEvent) => {
      (e.currentTarget as HTMLElement).style.opacity = '';
    },
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); },
    onDrop: (e: React.DragEvent) => { e.preventDefault(); },
    dropIndicator: null as 'above' | 'below' | null,
  });

  return (
    <div ref={outerRef}>
      <div
        ref={headerRef}
        role="button"
        className={cn('notion-item notion-item--folder group', folderDragOverId === folder.id && 'notion-item--drag-over')}
        onClick={() => onToggle(folder.id)}
      >
        <ChevronRight className={cn('notion-chevron', isExpanded && 'notion-chevron--expanded', !hasChildren && 'invisible')} />
        {isExpanded
          ? <FolderOpen className="notion-item-icon text-muted-foreground" />
          : <Folder className="notion-item-icon text-muted-foreground" />
        }
        <span className="notion-item-title notion-folder-title">{folder.name}</span>
        <div className="notion-item-actions">
          {onUpload && (
            <button
              className="notion-action-btn"
              title="Adicionar recurso"
              onClick={e => { e.stopPropagation(); onUpload(); }}
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
              <button className="notion-action-btn" title="Mais opções">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {onUpload && (
                <>
                  <DropdownMenuItem onClick={e => { e.stopPropagation(); onUpload(); }}>
                    <Upload className="mr-2 h-4 w-4" />
                    Adicionar recurso
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateSubfolder(folder.id); }}>
                <FolderPlus className="mr-2 h-4 w-4" />
                Nova subpasta
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={e => { e.stopPropagation(); onRenameFolder(folder); }}>
                <Edit className="mr-2 h-4 w-4" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={e => { e.stopPropagation(); onDeleteFolder(folder); }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className={cn('notion-folder-children', isExpanded && 'expanded')}>
        <div className="notion-folder-children-inner">
          <div className="notion-indent-guide">
            {/* Sub-folders (recursive) */}
            {folder.children.map(child => (
              <ResourceFolderItem
                key={child.id}
                folder={child}
                allFiles={allFiles}
                allFolders={allFolders}
                expandedFolders={expandedFolders}
                onToggle={onToggle}
                onExpand={onExpand}
                selectedFileId={selectedFileId}
                onSelectFile={onSelectFile}
                renamingFileId={renamingFileId}
                renameFileValue={renameFileValue}
                onRenameFileStart={onRenameFileStart}
                onRenameFileChange={onRenameFileChange}
                onRenameFileCommit={onRenameFileCommit}
                onDeleteFile={onDeleteFile}
                onMoveFileToFolder={onMoveFileToFolder}
                folderDragOverId={folderDragOverId}
                onFolderDragOver={onFolderDragOver}
                onFolderDragLeave={onFolderDragLeave}
                onFolderDrop={onFolderDrop}
                onRenameFolder={onRenameFolder}
                onDeleteFolder={onDeleteFolder}
                onCreateSubfolder={onCreateSubfolder}
              />
            ))}
            {/* Files in this folder */}
            {folderFiles.length === 0 && folder.children.length === 0 ? (
              <p className="text-xs text-muted-foreground px-3 py-1.5 italic">Pasta vazia</p>
            ) : (
              folderFiles.map(file => (
                <ResourceItem key={file.id} {...sharedItemProps(file)} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
