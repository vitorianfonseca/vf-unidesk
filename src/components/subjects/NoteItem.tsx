import React from 'react';
import { FileText, MoreHorizontal, Edit, Pin, PinOff, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NoteItemProps {
  note: { id: string; title: string; isPinned?: boolean };
  isSelected: boolean;
  onSelect: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: () => void;
  isReadMode?: boolean;
}

export const NoteItem = React.memo(function NoteItem({
  note,
  isSelected,
  onSelect,
  onTogglePin,
  onDelete,
  onRename,
  isReadMode = false,
}: NoteItemProps) {
  return (
    <button
      className={cn(
        'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[15px] transition-all duration-200 group',
        isSelected
          ? 'bg-secondary text-foreground shadow-sm'
          : 'hover:bg-secondary/50 text-muted-foreground active:scale-[0.99]'
      )}
      onClick={onSelect}
      title={note.title}
    >
      <FileText className={cn("h-4 w-4 shrink-0 transition-colors duration-200", isSelected && "text-primary")} />
      <span className="flex-1 truncate text-left">{note.title}</span>
      {!isReadMode && (
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6 transition-transform duration-150 hover:scale-110">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRename(); }}>
                <Edit className="mr-2 h-3.5 w-3.5" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onTogglePin}>
                {note.isPinned ? <PinOff className="mr-2 h-3.5 w-3.5" /> : <Pin className="mr-2 h-3.5 w-3.5" />}
                {note.isPinned ? 'Desafixar' : 'Fixar'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </button>
  );
});
