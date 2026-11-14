import React from 'react';
import { FileText, Sparkles, MoreHorizontal, Edit, Pin, PinOff, Trash2, ChevronRight, FilePlus } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NoteItemProps {
  note: { id: string; title: string; isPinned?: boolean; folder_id?: string; content_type?: string };
  isSelected: boolean;
  onSelect: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
  onDelete: (e?: React.MouseEvent) => void;
  onRename: () => void;
  hasChildren?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onCreateSubPage?: () => void;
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
  hasChildren = false,
  isExpanded = false,
  onToggleExpand,
  onCreateSubPage,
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
      className={cn('notion-item notion-item--note group', isSelected && 'notion-item--selected')}
      onClick={onSelect}
      onKeyDown={e => e.key === 'Enter' && onSelect()}
      draggable={draggable && !isReadMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Expand arrow — shown if has sub-pages, placeholder otherwise */}
      {hasChildren ? (
        <button
          className="notion-chevron shrink-0"
          onClick={e => { e.stopPropagation(); onToggleExpand?.(); }}
          title={isExpanded ? 'Recolher' : 'Expandir'}
        >
          <ChevronRight className={cn('h-3 w-3 transition-transform duration-150', isExpanded && 'rotate-90')} />
        </button>
      ) : (
        <span className="notion-chevron-placeholder" />
      )}

      {/* File icon — Sparkles for AI-generated HTML notes */}
      {note.content_type === 'html'
        ? <Sparkles className="notion-item-icon text-primary-ink/70" />
        : <FileText className="notion-item-icon" />
      }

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
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {onCreateSubPage && (
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onCreateSubPage(); }}>
                  <FilePlus className="mr-2 h-4 w-4" />
                  Nova sub-página
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={e => { e.stopPropagation(); onRename(); }}>
                <Edit className="mr-2 h-4 w-4" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onTogglePin}>
                {note.isPinned
                  ? <><PinOff className="mr-2 h-4 w-4" />Desafixar</>
                  : <><Pin className="mr-2 h-4 w-4" />Fixar</>}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
});
