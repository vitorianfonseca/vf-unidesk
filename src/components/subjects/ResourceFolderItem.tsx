import React, { useRef, useEffect, useState } from 'react';
import { FolderOpen, FolderPlus, Upload, MoreHorizontal, Trash2, File, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

  // Custom hex color support
  const hasCustomColor = folder.color && folder.color.startsWith('#');
  const iconStyle = hasCustomColor ? { color: folder.color } : undefined;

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
    <div className="mb-0.5" style={{ marginLeft: depth > 0 ? '12px' : 0 }}>
      <div
        className={cn(
          "w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[15px] transition-all duration-200 group cursor-pointer",
          "hover:bg-secondary/60 hover:text-foreground active:scale-[0.99]",
          expanded && "bg-secondary/30",
          isDragOver && "bg-primary/10 ring-2 ring-primary/30 ring-inset scale-[1.02] modern-drag-over"
        )}
        onClick={onToggle}
        title={folder.name}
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
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragOver(false);
          }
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
          className={cn(
            "h-3 w-3 shrink-0 text-muted-foreground/60 transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-muted-foreground",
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
        <span className={cn("flex-1 truncate text-left transition-colors duration-150", expanded ? "text-foreground font-medium" : "text-muted-foreground")}>{folder.name}</span>
        <div className="opacity-0 group-hover:opacity-100 flex items-center transition-opacity duration-150">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6 transition-transform duration-150 hover:scale-110">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onUpload(folder.id); }}>
                <Upload className="mr-2 h-3.5 w-3.5" />
                Carregar ficheiro
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateSubfolder(folder.id); }}>
                <FolderPlus className="mr-2 h-3.5 w-3.5" />
                Nova subpasta
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFolder(folder.id); }} className="text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" />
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
                "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[15px] transition-all duration-200 group/file cursor-grab active:cursor-grabbing",
                selectedResourceUrl === file.url
                  ? "bg-primary/5 text-foreground shadow-subtle modern-note-selected"
                  : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground active:scale-[0.99]"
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
              <File className="h-4 w-4 shrink-0" />
              <span className="truncate text-left flex-1">{file.name}</span>
              <button
                className="p-1 hover:bg-destructive/10 rounded-md transition-all duration-150 opacity-0 group-hover/file:opacity-100 hover:scale-110"
                onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id, folder.id); }}
                title="Eliminar ficheiro"
              >
                <Trash2 className="h-3 w-3 text-destructive" />
              </button>
            </div>
          ))}
          {(!folder.files || folder.files.length === 0) && (!folder.subfolders || folder.subfolders.length === 0) && (
            <div className="px-2 py-2 text-xs text-muted-foreground/70">
              Pasta vazia
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
