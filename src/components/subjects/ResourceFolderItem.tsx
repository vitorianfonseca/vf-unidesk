import React from 'react';
import { ChevronRight, Edit, Folder, FolderOpen, FolderPlus, MoreHorizontal, Trash2 } from 'lucide-react';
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
}: ResourceFolderItemProps) {
  const folderFiles = allFiles.filter(f => f.folder_id === folder.id);
  const isExpanded = expandedFolders.has(folder.id);
  const hasChildren = folderFiles.length > 0 || folder.children.length > 0;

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
    <div>
      <div
        role="button"
        className={cn('notion-item notion-item--folder group', folderDragOverId === folder.id && 'notion-item--drag-over')}
        onClick={() => onToggle(folder.id)}
        onDragOver={e => {
          if (!e.dataTransfer.types.includes('application/resource-id')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          onFolderDragOver(folder.id);
        }}
        onDragLeave={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) onFolderDragLeave();
        }}
        onDrop={e => {
          e.preventDefault();
          const fileId = e.dataTransfer.getData('application/resource-id');
          if (fileId) {
            onFolderDrop(folder.id, fileId);
            onExpand(folder.id);
          }
        }}
      >
        <ChevronRight className={cn('notion-chevron', isExpanded && 'notion-chevron--expanded', !hasChildren && 'invisible')} />
        {isExpanded
          ? <FolderOpen className="notion-item-icon text-foreground/45" />
          : <Folder className="notion-item-icon text-foreground/45" />
        }
        <span className="notion-item-title notion-folder-title">{folder.name}</span>
        <div className="notion-item-actions">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
              <button className="notion-action-btn" title="Mais opções">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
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
              <p className="text-xs text-muted-foreground/40 px-3 py-1.5 italic">Pasta vazia</p>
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
