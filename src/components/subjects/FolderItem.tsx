import React, { useState, useEffect, useRef } from 'react';
import { FolderOpen, FolderPlus, MoreHorizontal, Plus, Edit, Trash2, ChevronRight, Upload, File, FileImage } from 'lucide-react';
import type { ResourceFile } from '@/services/resource-folders.service';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { NoteItem } from './NoteItem';

interface FolderItemProps {
  folder: any;
  expanded: boolean;
  onToggle: () => void;
  selectedNoteId: string;
  onNoteSelect: (id: string) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onDeleteNote: (id: string, e?: React.MouseEvent) => void;
  onRenameNote: (id: string, title: string) => void;
  onCreateNote: () => void;
  onUploadResource?: () => void;
  onCreateSubfolder: () => void;
  onRenameFolder: () => void;
  onDeleteFolder: () => void;
  isReadMode?: boolean;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  expandedFolders: Set<string>;
  toggleFolder: (id: string) => void;
  depth?: number;
  onMoveNote?: (noteId: string, targetFolderId: string | null) => void;
  onMoveResource?: (resourceId: string, targetFolderId: string) => void;
  searchQuery?: string;
  onFolderFocus?: (id: string) => void;
  resources?: ResourceFile[];
  onSelectResource?: (id: string) => void;
}

export const FolderItem = React.memo(function FolderItem({
  folder,
  expanded,
  onToggle,
  selectedNoteId,
  onNoteSelect,
  onTogglePin,
  onDeleteNote,
  onRenameNote,
  onCreateNote,
  onUploadResource,
  onCreateSubfolder,
  onRenameFolder,
  onDeleteFolder,
  isReadMode = false,
  getFolderIcon,
  getFolderColor,
  expandedFolders,
  toggleFolder,
  depth = 0,
  onMoveNote,
  onMoveResource,
  searchQuery = '',
  onFolderFocus,
  resources = [],
  onSelectResource,
}: FolderItemProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Native event listeners on the outer wrapper (full area) — bypass React event delegation
  const outerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef({ folder, onMoveNote, onMoveResource, setIsDragOver });
  cbRef.current = { folder, onMoveNote, onMoveResource, setIsDragOver };

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const onDragOver = (e: DragEvent) => {
      const types = e.dataTransfer?.types ? Array.from(e.dataTransfer.types) : [];
      const isNote = types.includes('application/note-id');
      const isResource = types.includes('application/resource-id');
      if (!isNote && !isResource) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      cbRef.current.setIsDragOver(true);
    };
    const onDragLeave = (e: DragEvent) => {
      if (!el.contains(e.relatedTarget as Node)) cbRef.current.setIsDragOver(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      cbRef.current.setIsDragOver(false);
      const noteId = e.dataTransfer?.getData('application/note-id') ?? '';
      const resourceId = e.dataTransfer?.getData('application/resource-id') ?? '';
      const sourceFolderId = e.dataTransfer?.getData('application/note-folder') ?? '';
      const { folder, onMoveNote, onMoveResource } = cbRef.current;
      if (noteId && sourceFolderId !== folder.id && onMoveNote) onMoveNote(noteId, folder.id);
      if (resourceId && onMoveResource) onMoveResource(resourceId, folder.id);
    };
    el.addEventListener('dragover', onDragOver);
    el.addEventListener('dragleave', onDragLeave);
    el.addEventListener('drop', onDrop);
    return () => {
      el.removeEventListener('dragover', onDragOver);
      el.removeEventListener('dragleave', onDragLeave);
      el.removeEventListener('drop', onDrop);
    };
  }, []);

  const allNotes = folder.notes || [];
  const notes = searchQuery
    ? allNotes.filter((n: any) => n.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : allNotes;
  const subfolders = folder.children || folder.subfolders || [];
  const isExpanded = expanded || (!!searchQuery && notes.length > 0);
  const FolderIcon = getFolderIcon(folder.icon || 'folder');

  const hasCustomColor = folder.color && folder.color.startsWith('#');
  const iconColor = hasCustomColor ? folder.color : undefined;
  const iconColorClass = !hasCustomColor ? getFolderColor(folder.color || 'default') : undefined;

  const hasChildren = notes.length > 0 || subfolders.length > 0 || resources.length > 0;

  const getResourceIcon = (type: string) => {
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(type))
      return <FileImage className="notion-item-icon text-foreground/45" />;
    return <File className="notion-item-icon text-foreground/45" />;
  };

  return (
    <div ref={outerRef}>
      {/* Folder row */}
      <div
        ref={headerRef}
        role="button"
        className={cn(
          'notion-item notion-item--folder group',
          isDragOver && 'notion-item--drag-over',
        )}
        onClick={() => { onToggle(); onFolderFocus?.(folder.id); }}
        draggable={!isReadMode}
        onDragStart={e => {
          e.dataTransfer.setData('application/folder-id', folder.id);
          e.dataTransfer.effectAllowed = 'move';
          (e.currentTarget as HTMLElement).style.opacity = '0.4';
        }}
        onDragEnd={e => {
          (e.currentTarget as HTMLElement).style.opacity = '';
        }}
      >
        {/* Chevron — always takes up space; visible on hover or when expanded */}
        <ChevronRight
          className={cn(
            'notion-chevron',
            isExpanded && 'notion-chevron--expanded',
            !hasChildren && 'invisible',
          )}
        />

        {/* Folder icon */}
        {isExpanded
          ? (
            <FolderOpen
              className={cn('notion-item-icon', iconColorClass)}
              style={iconColor ? { color: iconColor } : undefined}
            />
          ) : (
            <FolderIcon
              className={cn('notion-item-icon', iconColorClass || 'text-foreground/45')}
              style={iconColor ? { color: iconColor } : undefined}
            />
          )}

        {/* Name */}
        <span className="notion-item-title notion-folder-title">{folder.name}</span>

        {/* Hover actions */}
        {!isReadMode && (
          <div className="notion-item-actions">
            {/* Quick add — dropdown with note or resource */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                <button className="notion-action-btn" title="Adicionar">
                  <Plus className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateNote(); }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova nota
                </DropdownMenuItem>
                {onUploadResource && (
                  <DropdownMenuItem onClick={e => { e.stopPropagation(); onUploadResource(); }}>
                    <Upload className="mr-2 h-4 w-4" />
                    Adicionar recurso
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* More options */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                <button className="notion-action-btn" title="Mais opções">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateNote(); }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova nota
                </DropdownMenuItem>
                {onUploadResource && (
                  <DropdownMenuItem onClick={e => { e.stopPropagation(); onUploadResource(); }}>
                    <Upload className="mr-2 h-4 w-4" />
                    Adicionar recurso
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateSubfolder(); }}>
                  <FolderPlus className="mr-2 h-4 w-4" />
                  Nova subpasta
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onRenameFolder(); }}>
                  <Edit className="mr-2 h-4 w-4" />
                  Renomear
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={e => { e.stopPropagation(); onDeleteFolder(); }}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar pasta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Children with animated expand/collapse */}
      {hasChildren && (
        <div className={cn('notion-folder-children', isExpanded && 'expanded')}>
          <div className="notion-folder-children-inner">
            <div className="notion-indent-guide">
              {subfolders.map((subfolder: any) => (
                <FolderItem
                  key={subfolder.id}
                  folder={subfolder}
                  expanded={expandedFolders.has(subfolder.id)}
                  onToggle={() => toggleFolder(subfolder.id)}
                  selectedNoteId={selectedNoteId}
                  onNoteSelect={onNoteSelect}
                  onTogglePin={onTogglePin}
                  onDeleteNote={onDeleteNote}
                  onRenameNote={onRenameNote}
                  onCreateNote={onCreateNote}
                  onCreateSubfolder={onCreateSubfolder}
                  onRenameFolder={onRenameFolder}
                  onDeleteFolder={onDeleteFolder}
                  isReadMode={isReadMode}
                  getFolderIcon={getFolderIcon}
                  getFolderColor={getFolderColor}
                  expandedFolders={expandedFolders}
                  toggleFolder={toggleFolder}
                  depth={depth + 1}
                  onMoveNote={onMoveNote}
                  searchQuery={searchQuery}
                  onFolderFocus={onFolderFocus}
                />
              ))}
              {notes.map((n: any) => (
                <NoteItem
                  key={n.id}
                  note={n}
                  isSelected={selectedNoteId === n.id}
                  onSelect={() => onNoteSelect(n.id)}
                  onTogglePin={e => onTogglePin(n.id, e)}
                  onDelete={e => onDeleteNote(n.id, e)}
                  onRename={() => onRenameNote(n.id, n.title)}
                  isReadMode={isReadMode}
                />
              ))}
              {resources.map((r: ResourceFile) => (
                <div
                  key={r.id}
                  role="button"
                  className="notion-item notion-item--note group"
                  onClick={() => onSelectResource?.(r.id)}
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.setData('application/resource-id', r.id);
                    e.dataTransfer.effectAllowed = 'move';
                    (e.currentTarget as HTMLElement).style.opacity = '0.4';
                  }}
                  onDragEnd={e => { (e.currentTarget as HTMLElement).style.opacity = ''; }}
                >
                  <span className="notion-chevron-placeholder" />
                  {getResourceIcon(r.type)}
                  <span className="notion-item-title">{r.name || 'Sem nome'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
