import React, { useState, useRef, useCallback, useMemo } from 'react';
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
  onMoveFolder?: (folderId: string, targetFolderId: string | null) => void;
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
  onMoveFolder,
  onMoveResource,
  searchQuery = '',
  onFolderFocus,
  resources = [],
  onSelectResource,
}: FolderItemProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [noteDropIndex, setNoteDropIndex] = useState<number | null>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // ── Note order within this folder (localStorage) ────────────────────────
  const folderOrderKey = `note-order:${folder.id}`;
  const [folderNoteOrder, setFolderNoteOrder] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(folderOrderKey) || '[]'); } catch { return []; }
  });

  const applyFolderOrder = useCallback((list: any[], order: string[]) => {
    if (!order.length) return list;
    const map = new Map(list.map((n: any) => [n.id, n]));
    const sorted: any[] = order.flatMap((id: string) => map.has(id) ? [map.get(id)] : []);
    list.forEach((n: any) => { if (!order.includes(n.id)) sorted.push(n); });
    return sorted;
  }, []);

  const handleFolderNoteReorder = useCallback((draggedId: string, atIndex: number) => {
    setFolderNoteOrder(prev => {
      const allNotes = folder.notes || [];
      const list = applyFolderOrder(allNotes, prev);
      const filtered = list.filter((n: any) => n.id !== draggedId);
      const dragged = list.find((n: any) => n.id === draggedId);
      if (dragged) filtered.splice(atIndex, 0, dragged);
      const next = filtered.map((n: any) => n.id);
      localStorage.setItem(folderOrderKey, JSON.stringify(next));
      return next;
    });
  }, [folder.notes, applyFolderOrder, folderOrderKey]);

  const handleDragOver = (e: React.DragEvent) => {
    const types = Array.from(e.dataTransfer.types);
    const isNote = types.includes('application/note-id');
    const isResource = types.includes('application/resource-id');
    const isFolder = types.includes('application/folder-id');
    if (!isNote && !isResource && !isFolder) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (!isNote) setIsDragOver(true); // only highlight for folder/resource drops
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!outerRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
      setNoteDropIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    const types = Array.from(e.dataTransfer.types);
    const isNote = types.includes('application/note-id');
    const isResource = types.includes('application/resource-id');
    const isFolder = types.includes('application/folder-id');
    if (!isNote && !isResource && !isFolder) { setIsDragOver(false); return; }
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    setNoteDropIndex(null);
    const noteId = e.dataTransfer.getData('application/note-id') ?? '';
    const resourceId = e.dataTransfer.getData('application/resource-id') ?? '';
    const sourceFolderId = e.dataTransfer.getData('application/note-folder') ?? '';
    const draggedFolderId = e.dataTransfer.getData('application/folder-id') ?? '';
    if (noteId && sourceFolderId !== folder.id && onMoveNote) onMoveNote(noteId, folder.id);
    if (resourceId && onMoveResource) onMoveResource(resourceId, folder.id);
    if (draggedFolderId && draggedFolderId !== folder.id && onMoveFolder) onMoveFolder(draggedFolderId, folder.id);
  };

  const allNotes = folder.notes || [];
  const sortedAllNotes = useMemo(() => applyFolderOrder(allNotes, folderNoteOrder), [allNotes, folderNoteOrder, applyFolderOrder]);
  const notes = searchQuery
    ? sortedAllNotes.filter((n: any) => n.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : sortedAllNotes;
  const subfolders = folder.children || folder.subfolders || [];
  const isExpanded = expanded || (!!searchQuery && notes.length > 0);
  const FolderIcon = getFolderIcon(folder.icon || 'folder');

  const hasCustomColor = folder.color && folder.color.startsWith('#');
  const iconColor = hasCustomColor ? folder.color : undefined;
  const iconColorClass = !hasCustomColor ? getFolderColor(folder.color || 'default') : undefined;

  const hasChildren = notes.length > 0 || subfolders.length > 0 || resources.length > 0;

  const getResourceIcon = (type: string) => {
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(type))
      return <FileImage className="notion-item-icon text-muted-foreground" />;
    return <File className="notion-item-icon text-muted-foreground" />;
  };

  return (
    <div
      ref={outerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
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
              className={cn('notion-item-icon', iconColorClass || 'text-muted-foreground')}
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
                  onMoveFolder={onMoveFolder}
                  searchQuery={searchQuery}
                  onFolderFocus={onFolderFocus}
                />
              ))}
              {/* Drop zone before first note */}
              <div
                className={`mx-2 rounded-full transition-all duration-100 ${noteDropIndex === 0 ? 'h-0.5 bg-primary my-0.5' : 'h-px bg-transparent'}`}
                onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.stopPropagation(); setNoteDropIndex(0); } }}
                onDragLeave={() => setNoteDropIndex(null)}
                onDrop={e => { e.preventDefault(); e.stopPropagation(); setNoteDropIndex(null); const id = e.dataTransfer.getData('application/note-id'); const src = e.dataTransfer.getData('application/note-folder'); if (id) { if (src !== folder.id) onMoveNote?.(id, folder.id); handleFolderNoteReorder(id, 0); } }}
              />
              {notes.map((n: any, idx: number) => (
                <React.Fragment key={n.id}>
                  <NoteItem
                    note={n}
                    isSelected={selectedNoteId === n.id}
                    onSelect={() => onNoteSelect(n.id)}
                    onTogglePin={e => onTogglePin(n.id, e)}
                    onDelete={e => onDeleteNote(n.id, e)}
                    onRename={() => onRenameNote(n.id, n.title)}
                    isReadMode={isReadMode}
                  />
                  <div
                    className={`mx-2 rounded-full transition-all duration-100 ${noteDropIndex === idx + 1 ? 'h-0.5 bg-primary my-0.5' : 'h-px bg-transparent'}`}
                    onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.stopPropagation(); setNoteDropIndex(idx + 1); } }}
                    onDragLeave={() => setNoteDropIndex(null)}
                    onDrop={e => { e.preventDefault(); e.stopPropagation(); setNoteDropIndex(null); const id = e.dataTransfer.getData('application/note-id'); const src = e.dataTransfer.getData('application/note-folder'); if (id) { if (src !== folder.id) onMoveNote?.(id, folder.id); handleFolderNoteReorder(id, idx + 1); } }}
                  />
                </React.Fragment>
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
