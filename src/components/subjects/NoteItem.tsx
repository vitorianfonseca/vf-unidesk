import React from 'react';
import { FileText, MoreHorizontal, Edit, Pin, PinOff, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NoteItemProps {
  note: { id: string; title: string; isPinned?: boolean; folder_id?: string };
  isSelected: boolean;
  onSelect: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: () => void;
  isReadMode?: boolean;
  draggable?: boolean;
}

export const NoteItem = React.memo(function NoteItem({
  note,
  isSelected,
  onSelect,
  onTogglePin,
  onDelete,
  onRename,
  isReadMode = false,
  draggable = true,
}: NoteItemProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/note-id', note.id);
    e.dataTransfer.setData('application/note-folder', note.folder_id || '');
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.4';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.currentTarget as HTMLElement).style.opacity = '';
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn('notion-item group', isSelected && 'notion-item--selected')}
      onClick={onSelect}
      onKeyDown={e => e.key === 'Enter' && onSelect()}
      draggable={draggable && !isReadMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Chevron placeholder — keeps alignment with folders */}
      <span className="notion-chevron-placeholder" />

      {/* File icon */}
      <FileText className="notion-item-icon" />

      {/* Title */}
      <span className="notion-item-title">
        {note.title || 'Sem título'}
      </span>

      {/* Pin badge */}
      {note.isPinned && (
        <Pin className="h-2.5 w-2.5 shrink-0 text-foreground/30 mr-0.5 rotate-45" />
      )}

      {/* Actions — shown on hover */}
      {!isReadMode && (
        <div className="notion-item-actions">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
              <button className="notion-action-btn" title="Mais opções">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={e => { e.stopPropagation(); onRename(); }}>
                <Edit className="mr-2 h-3.5 w-3.5" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onTogglePin}>
                {note.isPinned
                  ? <><PinOff className="mr-2 h-3.5 w-3.5" />Desafixar</>
                  : <><Pin className="mr-2 h-3.5 w-3.5" />Fixar</>}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
});
