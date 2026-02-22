import React, { useState } from 'react';
import { FolderOpen, FolderPlus, MoreHorizontal, Plus, Edit, Trash2, ChevronRight } from 'lucide-react';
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
  onDeleteNote: (id: string, e: React.MouseEvent) => void;
  onRenameNote: (id: string, title: string) => void;
  onCreateNote: () => void;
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
}: FolderItemProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const notes = folder.notes || [];
  const subfolders = folder.children || folder.subfolders || [];
  const FolderIcon = getFolderIcon(folder.icon || 'folder');

  const hasCustomColor = folder.color && folder.color.startsWith('#');
  const iconColor = hasCustomColor ? folder.color : undefined;
  const iconColorClass = !hasCustomColor ? getFolderColor(folder.color || 'default') : undefined;

  const hasChildren = notes.length > 0 || subfolders.length > 0;

  return (
    <div>
      {/* Folder row */}
      <div
        role="button"
        className={cn(
          'notion-item group',
          isDragOver && 'notion-item--drag-over',
        )}
        onClick={onToggle}
        onDragOver={e => {
          if (e.dataTransfer.types.includes('application/note-id')) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setIsDragOver(true);
          }
        }}
        onDragEnter={e => {
          if (e.dataTransfer.types.includes('application/note-id')) {
            e.preventDefault();
            setIsDragOver(true);
          }
        }}
        onDragLeave={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
        }}
        onDrop={e => {
          e.preventDefault();
          setIsDragOver(false);
          const noteId = e.dataTransfer.getData('application/note-id');
          const sourceFolderId = e.dataTransfer.getData('application/note-folder');
          if (noteId && sourceFolderId !== folder.id && onMoveNote) {
            onMoveNote(noteId, folder.id);
          }
        }}
      >
        {/* Chevron — always takes up space; visible on hover or when expanded */}
        <ChevronRight
          className={cn(
            'notion-chevron',
            expanded && 'notion-chevron--expanded',
            !hasChildren && 'invisible',
          )}
        />

        {/* Folder icon */}
        {expanded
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
        <span className="notion-item-title">{folder.name}</span>

        {/* Hover actions */}
        {!isReadMode && (
          <div className="notion-item-actions">
            {/* Quick add note inside this folder */}
            <button
              className="notion-action-btn"
              title="Nova nota"
              onClick={e => { e.stopPropagation(); onCreateNote(); }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>

            {/* More options */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                <button className="notion-action-btn" title="Mais opções">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateNote(); }}>
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Nova nota
                </DropdownMenuItem>
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateSubfolder(); }}>
                  <FolderPlus className="mr-2 h-3.5 w-3.5" />
                  Nova subpasta
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onRenameFolder(); }}>
                  <Edit className="mr-2 h-3.5 w-3.5" />
                  Renomear
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={e => { e.stopPropagation(); onDeleteFolder(); }}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Eliminar pasta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Children with Notion-style indent guide */}
      {expanded && hasChildren && (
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
        </div>
      )}
    </div>
  );
});
