import React, { useRef, useEffect, useState } from 'react';
import { FolderOpen, FolderPlus, MoreHorizontal, Plus, Edit, Trash2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
}: FolderItemProps) {
  const notes = folder.notes || [];
  const subfolders = folder.children || folder.subfolders || [];
  const FolderIcon = getFolderIcon(folder.icon || 'folder');
  const folderColorClass = getFolderColor(folder.color || 'default');

  // Use the custom color directly if folder has a hex color
  const hasCustomColor = folder.color && folder.color.startsWith('#');
  const iconStyle = hasCustomColor ? { color: folder.color } : undefined;

  // Animated content ref for smooth expand/collapse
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
      // Force a reflow before setting to 0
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
    <div className="mb-0.5" style={{ marginLeft: depth > 0 ? '12px' : 0 }}>
      <div
        className={cn(
          "w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[15px] transition-all duration-200 group cursor-pointer",
          "hover:bg-secondary/50 active:scale-[0.99]"
        )}
        onClick={onToggle}
        title={folder.name}
      >
        {/* Chevron indicator */}
        <ChevronRight
          className={cn(
            "h-3 w-3 shrink-0 text-muted-foreground/60 transition-transform duration-200",
            expanded && "rotate-90"
          )}
        />
        <div className="h-4 w-4 flex items-center justify-center shrink-0 transition-transform duration-200">
          {expanded ? (
            <FolderOpen
              className={cn("h-4 w-4 transition-all duration-200", !hasCustomColor && folderColorClass)}
              style={iconStyle}
            />
          ) : (
            <FolderIcon
              className={cn("h-4 w-4 transition-all duration-200", !hasCustomColor && folderColorClass)}
              style={iconStyle}
            />
          )}
        </div>
        <span className="flex-1 truncate text-left text-muted-foreground transition-colors duration-150">{folder.name}</span>
        {!isReadMode && (
          <div className="opacity-0 group-hover:opacity-100 flex items-center transition-opacity duration-150">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6 transition-transform duration-150 hover:scale-110">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateNote(); }}>
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Nova nota
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateSubfolder(); }}>
                  <FolderPlus className="mr-2 h-3.5 w-3.5" />
                  Nova subpasta
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRenameFolder(); }}>
                  <Edit className="mr-2 h-3.5 w-3.5" />
                  Renomear
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFolder(); }} className="text-destructive">
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      {/* Animated content */}
      <div
        ref={contentRef}
        className={cn(
          "ml-3 overflow-hidden transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
          !expanded && !isAnimating && "hidden"
        )}
        style={{
          maxHeight: contentHeight !== undefined ? `${contentHeight}px` : undefined,
          opacity: expanded ? 1 : 0,
          transition: 'max-height 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease',
        }}
      >
        <div className="mt-0.5">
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
              onCreateNote={() => onCreateNote()}
              onCreateSubfolder={onCreateSubfolder}
              onRenameFolder={() => onRenameFolder()}
              onDeleteFolder={() => onDeleteFolder()}
              isReadMode={isReadMode}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              depth={depth + 1}
            />
          ))}
          {notes.map((n: any) => (
            <NoteItem
              key={n.id}
              note={n}
              isSelected={selectedNoteId === n.id}
              onSelect={() => onNoteSelect(n.id)}
              onTogglePin={(e) => onTogglePin(n.id, e)}
              onDelete={(e) => onDeleteNote(n.id, e)}
              onRename={() => onRenameNote(n.id, n.title)}
              isReadMode={isReadMode}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
