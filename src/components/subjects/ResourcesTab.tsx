import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Edit, ExternalLink, File, FolderInput, MoreHorizontal, Plus, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ResourceFile, ResourceFolder } from '@/services/resource-folders.service';
import { PDFViewer } from './LazyPDFViewer';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import './modern-notes.css';

interface ResourcesTabProps {
  resourceFiles: ResourceFile[];
  selectedFileId: string | null;
  onSelectFile: (id: string | null) => void;
  onUpload: () => void;
  onRenameFile?: (id: string, name: string) => void;
  onDeleteFile?: (id: string) => void;
  onReorderFiles?: (files: ResourceFile[]) => void;
  subjectName?: string;
  /** When true, hides the internal tab bar (tab bar rendered externally) */
  hideTabBar?: boolean;
  /** When true, hides the subject name top bar */
  hideSubjectBar?: boolean;
  /** External PDF scale override (controlled by parent tab bar) */
  externalPdfScale?: number;
  /** Called when PDF scale changes from within (pinch zoom, etc.) */
  onExternalPdfScaleChange?: (scale: number) => void;
}

function isImage(type: string) {
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(type);
}

// ─── Resource Item (reusable sidebar row) ────────────────────────────────────

interface ResourceItemProps {
  file: ResourceFile;
  isSelected: boolean;
  isRenaming: boolean;
  renameValue: string;
  onSelect: () => void;
  onRenameStart: () => void;
  onRenameChange: (v: string) => void;
  onRenameCommit: () => void;
  onDelete: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  dropIndicator: 'above' | 'below' | null;
  folders?: ResourceFolder[];
  onMoveToFolder?: (folderId: string | null) => void;
}

export function ResourceItem({
  file, isSelected, isRenaming, renameValue,
  onSelect, onRenameStart, onRenameChange, onRenameCommit,
  onDelete, onDragStart, onDragEnd, onDragOver, onDrop, dropIndicator,
  folders, onMoveToFolder,
}: ResourceItemProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isRenaming) inputRef.current?.select();
  }, [isRenaming]);

  return (
    <div className="relative" onDragOver={onDragOver} onDrop={onDrop}>
      {dropIndicator === 'above' && <div className="sidebar-drop-indicator" />}

      <div
        role="button"
        className={cn('notion-item notion-item--note group', isSelected && 'notion-item--selected')}
        onClick={isRenaming ? undefined : onSelect}
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <span className="notion-chevron-placeholder" />
        <File className="notion-item-icon" />

        {isRenaming ? (
          <input
            ref={inputRef}
            className="flex-1 min-w-0 bg-transparent border-b border-primary text-[14px] font-medium outline-none"
            value={renameValue}
            onChange={e => onRenameChange(e.target.value)}
            onBlur={onRenameCommit}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === 'Escape') onRenameCommit();
            }}
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <span className="notion-item-title">{file.name || 'Sem nome'}</span>
        )}

        {!isRenaming && (
          <div className="notion-item-actions">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                <button className="notion-action-btn" title="Mais opções">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={e => { e.stopPropagation(); onRenameStart(); }}>
                  <Edit className="mr-2 h-4 w-4" />
                  Renomear
                </DropdownMenuItem>
                {onMoveToFolder && folders && folders.length > 0 && (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger onClick={e => e.stopPropagation()}>
                      <FolderInput className="mr-2 h-4 w-4" />
                      Mover para
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      {file.folder_id && (
                        <DropdownMenuItem onClick={e => { e.stopPropagation(); onMoveToFolder(null); }}>
                          Sem pasta
                        </DropdownMenuItem>
                      )}
                      {folders.filter(f => f.id !== file.folder_id).map(f => (
                        <DropdownMenuItem key={f.id} onClick={e => { e.stopPropagation(); onMoveToFolder(f.id); }}>
                          {f.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={e => { e.stopPropagation(); onDelete(); }}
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

      {dropIndicator === 'below' && <div className="sidebar-drop-indicator" />}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function ResourcesTab({
  resourceFiles,
  selectedFileId,
  onSelectFile,
  onUpload,
  onRenameFile,
  onDeleteFile,
  onReorderFiles,
  subjectName: _subjectName,
  hideTabBar = false,
  hideSubjectBar = false,
  externalPdfScale,
  onExternalPdfScaleChange,
}: ResourcesTabProps) {
  const isMobile = useIsMobile();

  // Per-tab PDF zoom state — each open tab remembers its own scale
  const [tabScales, setTabScales] = useState<Record<string, number>>({});
  const zoomInputRef = useRef<HTMLInputElement>(null);

  const getTabScale = (tabId: string) => tabScales[tabId] ?? 0.85;
  const setTabScale = (tabId: string, scale: number) => {
    setTabScales(prev => ({ ...prev, [tabId]: scale }));
    if (tabId === selectedFileId) onExternalPdfScaleChange?.(scale);
  };
  // If external scale is provided, use it for the active tab; otherwise internal
  const activeScale = externalPdfScale !== undefined
    ? externalPdfScale
    : (selectedFileId ? getTabScale(selectedFileId) : 0.85);
  // Derived zoom display — computed directly, no extra state/useEffect needed
  const zoomInputValue = `${Math.round(activeScale * 100)}%`;

  // Keep the uncontrolled zoom input in sync when activeScale changes externally
  useEffect(() => {
    if (zoomInputRef.current && document.activeElement !== zoomInputRef.current) {
      zoomInputRef.current.value = zoomInputValue;
    }
  }, [zoomInputValue]);

  // VS Code-style open tabs
  const [openTabs, setOpenTabs] = useState<string[]>(selectedFileId ? [selectedFileId] : []);
  const [draggingTabId, setDraggingTabId] = useState<string | null>(null);
  const [dragOverTabId, setDragOverTabId] = useState<string | null>(null);

  // Mobile rename/drag state (desktop uses AppSidebar)
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [dragPosition, setDragPosition] = useState<'above' | 'below'>('below');
  const draggingIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedFileId && !openTabs.includes(selectedFileId)) {
      setOpenTabs(prev => [...prev, selectedFileId!]);
    }
  }, [selectedFileId]);

  useEffect(() => {
    setOpenTabs(prev => prev.filter(id => resourceFiles.some(f => f.id === id)));
  }, [resourceFiles]);

  const closeTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(id => id !== tabId);
    setOpenTabs(newTabs);
    if (selectedFileId === tabId) {
      if (newTabs.length > 0) {
        const idx = openTabs.indexOf(tabId);
        onSelectFile(newTabs[Math.min(idx, newTabs.length - 1)]);
      } else {
        onSelectFile(null);
      }
    }
  };

  const file = resourceFiles.find(f => f.id === selectedFileId) ?? null;

  const startRename = (f: ResourceFile) => { setRenamingId(f.id); setRenameValue(f.name); };
  const commitRename = (id: string) => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== resourceFiles.find(f => f.id === id)?.name) onRenameFile?.(id, trimmed);
    setRenamingId(null);
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    draggingIdRef.current = id;
    e.dataTransfer.setData('application/resource-id', id);
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.4';
  };
  const handleDragEnd = (e: React.DragEvent) => {
    draggingIdRef.current = null;
    setDragOverId(null);
    (e.currentTarget as HTMLElement).style.opacity = '';
  };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    if (!e.dataTransfer.types.includes('application/resource-id')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOverId(id);
    setDragPosition(e.clientY < rect.top + rect.height / 2 ? 'above' : 'below');
  };
  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('application/resource-id');
    setDragOverId(null);
    if (!sourceId || sourceId === targetId) return;
    const files = [...resourceFiles];
    const fromIdx = files.findIndex(f => f.id === sourceId);
    const toIdx = files.findIndex(f => f.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = files.splice(fromIdx, 1);
    const insertAt = dragPosition === 'above' ? toIdx : toIdx + 1;
    files.splice(insertAt > fromIdx ? insertAt - 1 : insertAt, 0, moved);
    onReorderFiles?.(files.map((f, i) => ({ ...f, position: i })));
  };

  // ─── Mobile: file list view ───────────────────────────────────────────────
  if (isMobile && !file) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {resourceFiles.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-10 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-secondary/60 flex items-center justify-center mb-4">
              <File className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold text-foreground mb-1">Sem recursos ainda</p>
            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Carrega PDFs, imagens e outros ficheiros.</p>
            <Button size="sm" onClick={onUpload} className="w-full">
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Adicionar recurso
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto overflow-x-hidden pt-3 pb-4 px-2 notion-sidebar-list">
            <div className="space-y-0.5 modern-notes-appear">
              {resourceFiles.map(f => (
                <ResourceItem
                  key={f.id}
                  file={f}
                  isSelected={f.id === selectedFileId}
                  isRenaming={renamingId === f.id}
                  renameValue={renameValue}
                  onSelect={() => onSelectFile(f.id)}
                  onRenameStart={() => startRename(f)}
                  onRenameChange={setRenameValue}
                  onRenameCommit={() => commitRename(f.id)}
                  onDelete={() => onDeleteFile?.(f.id)}
                  onDragStart={e => handleDragStart(e, f.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={e => handleDragOver(e, f.id)}
                  onDrop={e => handleDrop(e, f.id)}
                  dropIndicator={dragOverId === f.id ? dragPosition : null}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── Mobile: file viewer ─────────────────────────────────────────────────
  if (isMobile && file) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="h-11 shrink-0 border-b border-border/40 bg-card flex items-center gap-1 px-3">
          <button
            onClick={() => onSelectFile(null)}
            className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold truncate flex-1 min-w-0 mx-1">{file.name}</span>
          {file.type === 'pdf' && (
            <>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={() => setTabScale(file.id, Math.max(0.25, +(getTabScale(file.id) - 0.25).toFixed(2)))}>
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={() => setTabScale(file.id, Math.min(5, +(getTabScale(file.id) + 0.25).toFixed(2)))}>
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
        {file.type === 'pdf' ? (
          <div className="flex-1 min-h-0 overflow-hidden">
            <PDFViewer url={file.url} pdfScale={getTabScale(file.id)} onScaleChange={(s) => setTabScale(file.id, s)} />
          </div>
        ) : isImage(file.type) ? (
          <div className="flex-1 overflow-auto flex items-center justify-center p-4 bg-muted/20">
            <img src={file.url} alt={file.name} className="max-w-full object-contain rounded-lg shadow-sm" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 text-muted-foreground">
            <File className="h-12 w-12" />
            <p className="text-sm font-medium">Pré-visualização não disponível</p>
            <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg border border-border hover:bg-foreground/[0.04] text-foreground transition-colors">
              <ExternalLink className="h-3.5 w-3.5" />
              Abrir ficheiro
            </a>
          </div>
        )}
      </div>
    );
  }

  // ─── Desktop layout (tab bar + content; file list is in AppSidebar) ────────
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top bar — subject name centered, same as NotesTab */}
      {!hideSubjectBar && (
        <div className="h-12 shrink-0 border-b border-border/40 bg-card flex items-center justify-center">
          {_subjectName && (
            <span className="text-[17px] font-semibold text-foreground tracking-tight truncate px-4">{_subjectName}</span>
          )}
        </div>
      )}
      {/* Tab bar */}
      {!hideTabBar && openTabs.length > 0 && (
        <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card notes-tabbar">
          {/* Scrollable tabs */}
          <div className="flex items-stretch flex-1 overflow-x-auto min-w-0">
            {openTabs.map(tabId => {
              const tabFile = resourceFiles.find(f => f.id === tabId);
              if (!tabFile) return null;
              const isActive = tabId === selectedFileId;
              const isDragging = draggingTabId === tabId;
              const isDragOver = dragOverTabId === tabId && !isDragging;
              return (
                <div
                  key={tabId}
                  role="button"
                  draggable
                  onClick={() => onSelectFile(tabId)}
                  onDragStart={e => {
                    setDraggingTabId(tabId);
                    e.dataTransfer.setData('application/tab-id', tabId);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragOver={e => {
                    if (!e.dataTransfer.types.includes('application/tab-id')) return;
                    e.preventDefault();
                    setDragOverTabId(tabId);
                  }}
                  onDragLeave={() => setDragOverTabId(null)}
                  onDrop={e => {
                    e.preventDefault();
                    const sourceId = e.dataTransfer.getData('application/tab-id');
                    setDragOverTabId(null);
                    setDraggingTabId(null);
                    if (!sourceId || sourceId === tabId) return;
                    setOpenTabs(prev => {
                      const next = [...prev];
                      const from = next.indexOf(sourceId);
                      const to = next.indexOf(tabId);
                      if (from === -1 || to === -1) return prev;
                      next.splice(from, 1);
                      next.splice(to, 0, sourceId);
                      return next;
                    });
                  }}
                  onDragEnd={() => { setDraggingTabId(null); setDragOverTabId(null); }}
                  className={cn(
                    'group flex items-center gap-1.5 px-3 border-r border-border/40 shrink-0 max-w-[200px] min-w-0 relative',
                    'text-[14px] font-semibold transition-colors duration-100 select-none',
                    isActive
                      ? 'bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary'
                      : 'bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                    isDragging && 'opacity-40',
                    isDragOver && 'border-l-2 border-l-primary',
                  )}
                >
                  <span className="truncate flex-1 min-w-0">{tabFile.name}</span>
                  <button
                    onClick={(e) => closeTab(tabId, e)}
                    className={cn(
                      'shrink-0 rounded p-0.5 transition-all',
                      isActive ? 'opacity-40 hover:opacity-100' : 'md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100',
                      'hover:bg-foreground/10 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* PDF tools — fixed on the right */}
          {file?.type === 'pdf' && selectedFileId && (
            <div className="flex items-center gap-1 shrink-0 px-2 border-l border-border/30">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setTabScale(selectedFileId, Math.max(0.25, +(activeScale - 0.25).toFixed(2)))}>
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <input
                ref={zoomInputRef}
                type="text"
                className="text-[13px] text-muted-foreground min-w-[44px] text-center bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-border rounded px-1"
                defaultValue={zoomInputValue}
                onFocus={e => e.target.select()}
                onBlur={e => {
                  const raw = e.target.value.replace('%', '').trim();
                  const n = parseFloat(raw);
                  if (!isNaN(n) && n >= 10 && n <= 500) setTabScale(selectedFileId, +(n / 100).toFixed(2));
                  else e.target.value = zoomInputValue;
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                  if (e.key === 'Escape') {
                    (e.target as HTMLInputElement).value = zoomInputValue;
                    (e.target as HTMLInputElement).blur();
                  }
                }}
              />
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setTabScale(selectedFileId, Math.min(5, +(activeScale + 0.25).toFixed(2)))}>
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <div className="w-px h-4 bg-border mx-0.5" />
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir em nova aba"
                className="p-1.5 rounded-md hover:bg-foreground/[0.07] text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Content */}

      {/* PDF tabs — all kept mounted to avoid unmount/remount glitch on tab switch */}
      {openTabs.map(tabId => {
        const tabFile = resourceFiles.find(f => f.id === tabId);
        if (!tabFile || tabFile.type !== 'pdf') return null;
        return (
          <div key={tabId} className={cn('flex-1 min-h-0 overflow-hidden', tabId !== selectedFileId && 'hidden')}>
            <PDFViewer
              url={tabFile.url}
              pdfScale={tabId === selectedFileId && externalPdfScale !== undefined ? externalPdfScale : getTabScale(tabId)}
              onScaleChange={(s) => setTabScale(tabId, s)}
            />
          </div>
        );
      })}

      {/* Non-PDF active file (image / other) */}
      {file && file.type !== 'pdf' && (
        isImage(file.type) ? (
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="shrink-0 h-11 flex items-center gap-3 px-4 bg-card border-b border-border/30 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <span className="text-[13px] font-medium text-foreground flex-1 truncate">{file.name}</span>
              <a href={file.url} target="_blank" rel="noopener noreferrer" title="Abrir em nova aba" className="p-1.5 rounded-md hover:bg-foreground/[0.07] text-muted-foreground hover:text-foreground transition-colors shrink-0">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-muted/20">
              <div className="bg-white dark:bg-card rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.06),0_6px_24px_rgba(0,0,0,0.08)] p-6">
                <img src={file.url} alt={file.name} className="max-w-full max-h-[calc(100vh-200px)] object-contain" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 text-muted-foreground">
            <File className="h-12 w-12" />
            <p className="text-sm font-medium">Pré-visualização não disponível</p>
            <a href={file.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg border border-border hover:bg-foreground/[0.04] text-foreground transition-colors">
              <ExternalLink className="h-3.5 w-3.5" />
              Abrir ficheiro
            </a>
          </div>
        )
      )}

      {/* Empty state — no file selected */}
      {!file && (
        <div className="flex-1 bg-muted/30 overflow-y-auto">
          <div className="p-6">
            <section className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%), radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%), linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)` }} />
                <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
              </div>
              <div className="relative px-4 sm:px-8 py-6 sm:py-8">
                <p className="text-muted-foreground mb-1 text-sm">Os teus materiais de estudo</p>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Recursos</h2>
                <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">Carrega PDFs, documentos Word, apresentações, imagens e muito mais.</p>
                <div className="flex flex-wrap gap-2">
                  {['PDFs', 'Word & PowerPoint', 'Imagens', 'Excel'].map(feat => (
                    <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-muted-foreground text-xs">
                      <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
