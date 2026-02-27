import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Folder as FolderIcon, FolderPlus, Search, Upload, ZoomIn, ZoomOut, X, File, Trash2, Edit, MoreHorizontal, Bot, PanelRightClose, ChevronLeft, ChevronRight } from 'lucide-react';
import { AIPanel } from '@/components/ai';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Document, Page } from 'react-pdf';
import { ResourceFolderItem, type ResourceFile, type ResourceFolder } from './ResourceFolderItem';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';
import './modern-notes.css';

interface ResourcesTabProps {
  resourceFolders: ResourceFolder[];
  rootResources: ResourceFile[];
  selectedResource: ResourceFile | null;
  onResourceSelect: (file: ResourceFile | null) => void;
  onUpload: (folderId: string | null) => void;
  onCreateFolder: (parentId: string | null) => void;
  onDeleteFolder: (folderId: string) => void;
  onDeleteFile: (fileId: string, parentFolderId: string | null) => void;
  onRenameFile?: (fileId: string, currentName: string) => void;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  onMoveFile?: (fileId: string, targetFolderId: string | null) => void;
  activeTab?: 'notas' | 'recursos' | 'avaliacoes';
  onTabChange?: (tab: 'notas' | 'recursos' | 'avaliacoes') => void;
  hideSidebar?: boolean;
  subjectId?: string;
}


export function ResourcesTab({
  resourceFolders,
  rootResources,
  selectedResource,
  onResourceSelect,
  onUpload,
  onCreateFolder,
  onDeleteFolder,
  onDeleteFile,
  getFolderIcon,
  getFolderColor,
  onMoveFile,
  onRenameFile,
  activeTab = 'recursos',
  onTabChange,
  hideSidebar = false,
  subjectId,
}: ResourcesTabProps) {
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(new Set());
  const [resourceSearchQuery, setResourceSearchQuery] = useState('');
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const [pdfWidth, setPdfWidth] = useState<number | undefined>(undefined);
  const resizeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState<number>(0.85);
  const [zoomInputValue, setZoomInputValue] = useState<string>('85%');
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [aiPanelCollapsed, setAiPanelCollapsed] = useState(true);

  // Keep zoom input in sync with pdfScale when changed via buttons
  useEffect(() => {
    setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
  }, [pdfScale]);

  // Reset PDF state when resource changes
  useEffect(() => {
    if (selectedResource) {
      setPdfScale(0.85);
    }
  }, [selectedResource]);

  // Observe PDF container size changes
  useEffect(() => {
    if (!pdfContainerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (width > 0) {
          if (resizeDebounceRef.current) clearTimeout(resizeDebounceRef.current);
          resizeDebounceRef.current = setTimeout(() => {
            setPdfWidth(width - 64);
            resizeDebounceRef.current = null;
          }, 50);
        }
      }
    });

    resizeObserver.observe(pdfContainerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [selectedResource]);

  const toggleResourceFolder = (id: string) => {
    setExpandedResourceFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Filter resources based on search query
  const filterResourceFolder = (folder: ResourceFolder, query: string): ResourceFolder | null => {
    const lowerQuery = query.toLowerCase();
    const folderMatches = folder.name.toLowerCase().includes(lowerQuery);
    const matchingFiles = folder.files.filter(file =>
      file.name.toLowerCase().includes(lowerQuery)
    );
    const matchingSubfolders = folder.subfolders
      .map(subfolder => filterResourceFolder(subfolder, query))
      .filter((subfolder): subfolder is ResourceFolder => subfolder !== null);

    if (folderMatches || matchingFiles.length > 0 || matchingSubfolders.length > 0) {
      return {
        ...folder,
        files: folderMatches ? folder.files : matchingFiles,
        subfolders: folderMatches ? folder.subfolders : matchingSubfolders,
      };
    }
    return null;
  };

  const filteredResourceFolders = useMemo(() => {
    if (!resourceSearchQuery.trim()) return resourceFolders;
    return resourceFolders
      .map(folder => filterResourceFolder(folder, resourceSearchQuery))
      .filter((folder): folder is ResourceFolder => folder !== null);
  }, [resourceFolders, resourceSearchQuery]);

  const filteredRootResources = useMemo(() => {
    if (!resourceSearchQuery.trim()) return rootResources;
    const lowerQuery = resourceSearchQuery.toLowerCase();
    return rootResources.filter(file =>
      file.name.toLowerCase().includes(lowerQuery)
    );
  }, [rootResources, resourceSearchQuery]);

  // Flat list of all files (for tab lookup)
  const allFiles = useMemo(() => {
    const collectFiles = (folders: ResourceFolder[]): ResourceFile[] =>
      folders.flatMap(f => [...f.files, ...collectFiles(f.subfolders)]);
    return [...rootResources, ...collectFiles(resourceFolders)];
  }, [rootResources, resourceFolders]);

  // VS Code-style open tabs (persisted)
  const [openResourceTabs, setOpenResourceTabs] = useState<string[]>(() => {
    if (!subjectId) return selectedResource ? [selectedResource.id] : [];
    const saved = localStorage.getItem(`openResourceTabs-${subjectId}`);
    if (saved) { try { return JSON.parse(saved); } catch { /* ignore */ } }
    return selectedResource ? [selectedResource.id] : [];
  });

  useEffect(() => {
    if (!selectedResource) return;
    setOpenResourceTabs(prev => {
      const next = prev.includes(selectedResource.id) ? prev : [...prev, selectedResource.id];
      if (subjectId) localStorage.setItem(`openResourceTabs-${subjectId}`, JSON.stringify(next));
      return next;
    });
  }, [selectedResource?.id]);

  // Remove tabs for files that no longer exist (deleted)
  useEffect(() => {
    setOpenResourceTabs(prev => {
      const next = prev.filter(id => allFiles.some(f => f.id === id));
      if (subjectId) localStorage.setItem(`openResourceTabs-${subjectId}`, JSON.stringify(next));
      return next;
    });
  }, [allFiles]);

  const closeResourceTab = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = openResourceTabs.filter(id => id !== fileId);
    setOpenResourceTabs(newTabs);
    if (selectedResource?.id === fileId) {
      if (newTabs.length > 0) {
        const idx = openResourceTabs.indexOf(fileId);
        const nextFile = allFiles.find(f => f.id === newTabs[Math.min(idx, newTabs.length - 1)]) ?? null;
        onResourceSelect(nextFile);
      } else {
        onResourceSelect(null);
      }
    }
  };

  return (
    <PanelGroup direction="horizontal" className="flex-1 min-h-0">
      {!hideSidebar && (<>
      {/* Resources Sidebar */}
      <Panel
        defaultSize={17}
        minSize={13}
        maxSize={30}
        className="modern-notes-sidebar bg-card border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col min-w-0">
          {/* Tab switcher + Search */}
          <div className="shrink-0">
            {/* Tab switcher — same h-9 height as editor tab bar */}
            <div className="h-9 flex items-center px-1 border-b border-border/40 bg-card">
              <div className="flex items-stretch flex-1">
                <button
                  onClick={() => onTabChange?.('notas')}
                  className={cn(
                    "relative flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[14px] font-semibold transition-all duration-200",
                    activeTab === 'notas'
                      ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--color-active-indicator)]"
                      : "text-foreground/40 hover:text-foreground/65"
                  )}
                >
                  <FileText className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Notas
                </button>
                <button
                  onClick={() => onTabChange?.('recursos')}
                  className={cn(
                    "relative flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[14px] font-semibold transition-all duration-200",
                    activeTab === 'recursos'
                      ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--color-active-indicator)]"
                      : "text-foreground/40 hover:text-foreground/65"
                  )}
                >
                  <FolderIcon className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Recursos
                </button>
              </div>
            </div>
            {/* Search */}
            <div className="px-2 py-1.5 border-b border-border/30">
              <div className="relative min-w-0 modern-search-wrapper">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-foreground/25 pointer-events-none" />
                <Input
                  placeholder="Filtrar recursos..."
                  className="pl-6 h-7 text-[13px] border-0 bg-transparent focus:bg-foreground/[0.04] focus:ring-0 rounded-[3px] placeholder:text-foreground/25 transition-colors duration-100"
                  value={resourceSearchQuery}
                  onChange={(e) => setResourceSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 min-w-0 modern-notes-list">
            {/* Empty state */}
            {filteredResourceFolders.length === 0 && filteredRootResources.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 px-3 text-center modern-empty-state">
                <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4 modern-empty-icon">
                  <Upload className="h-8 w-8 text-muted-foreground/30" />
                </div>
                <p className="text-sm font-semibold text-foreground/80 mb-1">
                  Ainda não tens recursos
                </p>
                <p className="text-sm text-muted-foreground mb-6 max-w-[200px]">
                  Cria uma pasta ou carrega um ficheiro
                </p>
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <Button size="sm" variant="outline" onClick={() => onUpload(null)} className="w-full">
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Carregar ficheiros
                  </Button>
                </div>
              </div>
            )}

            {/* Resource folders */}
            {filteredResourceFolders.map((folder) => (
              <ResourceFolderItem
                key={folder.id}
                folder={folder}
                expanded={expandedResourceFolders.has(folder.id)}
                onToggle={() => toggleResourceFolder(folder.id)}
                selectedResourceUrl={selectedResource?.url}
                onResourceSelect={onResourceSelect}
                onUpload={(folderId: string) => onUpload(folderId)}
                onCreateSubfolder={(parentId: string) => onCreateFolder(parentId)}
                onDeleteFolder={onDeleteFolder}
                onDeleteFile={onDeleteFile}
                onRenameFile={onRenameFile}
                getFolderIcon={getFolderIcon}
                getFolderColor={getFolderColor}
                expandedFolders={expandedResourceFolders}
                toggleFolder={toggleResourceFolder}
                onMoveFile={onMoveFile}
              />
            ))}

            {/* Root resources - drop zone for moving files out of folders */}
            <div
              className="mt-2"
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('application/resource-file-id')) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                const fileId = e.dataTransfer.getData('application/resource-file-id');
                const sourceFolderId = e.dataTransfer.getData('application/resource-file-folder');
                if (fileId && sourceFolderId && onMoveFile) {
                  onMoveFile(fileId, null);
                }
              }}
            >
              {filteredRootResources.map((file) => (
                <div
                  key={file.id}
                  className={cn(
                    "notion-item notion-item--note group cursor-grab active:cursor-grabbing",
                    selectedResource?.url === file.url && "notion-item--selected"
                  )}
                  onClick={() => onResourceSelect(file)}
                  title={file.name}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/resource-file-id', file.id);
                    e.dataTransfer.setData('application/resource-file-folder', '');
                    e.dataTransfer.effectAllowed = 'move';
                    (e.currentTarget as HTMLElement).classList.add('opacity-50');
                  }}
                  onDragEnd={(e) => {
                    (e.currentTarget as HTMLElement).classList.remove('opacity-50');
                  }}
                >
                  <span className="notion-chevron-placeholder" />
                  <File className="notion-item-icon" />
                  <span className="truncate text-left flex-1">{file.name}</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <button className="notion-action-btn opacity-0 group-hover:opacity-100" title="Mais opções">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRenameFile?.(file.id, file.name); }}>
                        <Edit className="mr-2 h-3.5 w-3.5" />
                        Renomear
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id, null); }} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>

            {/* New folder button - Modern */}
            <button
              className="modern-new-folder-btn w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-200 mt-3 active:scale-[0.98] border border-transparent hover:border-border"
              onClick={() => onCreateFolder(null)}
            >
              <FolderPlus className="h-4 w-4 shrink-0" />
              <span className="truncate font-medium">Nova pasta</span>
            </button>
          </div>
        </div>
      </Panel>

      <PanelResizeHandle className="modern-resize-handle w-1 bg-border/50 hover:bg-primary/40 transition-all duration-200 cursor-col-resize relative" />
      </>)}

      {/* PDF Viewer + AI panel */}
      <Panel className="bg-gradient-to-br from-secondary/30 to-background modern-editor-panel min-w-0 overflow-hidden">
        <div className="h-full flex flex-row min-h-0">
          {/* Main column: tabs + PDF + thumbnails */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            {openResourceTabs.length > 0 ? (
              <>
                {/* Tab bar */}
                <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card">
                  <div className="flex items-stretch flex-1 overflow-x-auto min-w-0 notes-tabbar bg-card">
                    {openResourceTabs.map(fileId => {
                      const file = allFiles.find(f => f.id === fileId);
                      if (!file) return null;
                      const isActive = selectedResource?.id === fileId;
                      return (
                        <div
                          key={fileId}
                          role="button"
                          onClick={() => onResourceSelect(file)}
                          className={cn(
                            "group flex items-center gap-1.5 px-3 border-r border-border/40 cursor-pointer shrink-0 max-w-[200px] min-w-0 relative",
                            "text-[14px] font-semibold transition-colors duration-100 select-none",
                            isActive
                              ? "bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--color-active-indicator)]"
                              : "bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                          )}
                        >
                          <span className="truncate flex-1 min-w-0">{file.name}</span>
                          <button
                            onClick={(e) => closeResourceTab(fileId, e)}
                            className={cn(
                              "shrink-0 rounded p-0.5 transition-all",
                              "opacity-0 group-hover:opacity-100",
                              "hover:bg-foreground/10 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {/* Zoom + thumbnails + AI controls */}
                  {selectedResource && (
                    <div className="flex items-center gap-1 px-2 shrink-0 border-l border-border/40">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setPdfScale(s => Math.max(0.25, +(s - 0.25).toFixed(2)))}>
                        <ZoomOut className="h-3.5 w-3.5" />
                      </Button>
                      <input
                        type="text"
                        className="text-[13px] text-muted-foreground min-w-[44px] text-center bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-border rounded px-1"
                        value={zoomInputValue}
                        onFocus={e => e.target.select()}
                        onChange={e => setZoomInputValue(e.target.value)}
                        onBlur={e => {
                          const raw = e.target.value.replace('%', '').trim();
                          const n = parseFloat(raw);
                          if (!isNaN(n) && n >= 10 && n <= 500) {
                            setPdfScale(+(n / 100).toFixed(2));
                          } else {
                            setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
                          }
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                          if (e.key === 'Escape') {
                            setZoomInputValue(`${Math.round(pdfScale * 100)}%`);
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                      />
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setPdfScale(s => Math.min(5, +(s + 0.25).toFixed(2)))}>
                        <ZoomIn className="h-3.5 w-3.5" />
                      </Button>
                      <div className="w-px h-4 bg-border mx-1" />
                      <Button
                        onClick={() => setAiPanelCollapsed(!aiPanelCollapsed)}
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-muted-foreground hover:text-foreground hover:bg-secondary/70 shrink-0 text-[14px] font-semibold rounded"
                        title={aiPanelCollapsed ? "Assistente IA" : "Fechar IA"}
                      >
                        {aiPanelCollapsed ? (
                          <><Bot className="h-4 w-4 mr-1" strokeWidth={2.5} />IA</>
                        ) : (
                          <><PanelRightClose className="h-4 w-4 mr-1" strokeWidth={2.5} />IA</>
                        )}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Content area: PDF + thumbnails right panel */}
                <div className="flex-1 min-h-0 flex overflow-hidden">
                  {selectedResource ? (
                    <div
                      ref={pdfContainerRef}
                      className="flex-1 overflow-auto min-w-0"
                    >
                      <Document
                        file={selectedResource.url}
                        onLoadSuccess={({ numPages: n }) => {
                          setNumPages(n);
                          if (pdfContainerRef.current) {
                            setPdfWidth(pdfContainerRef.current.clientWidth - 48);
                          }
                        }}
                        onLoadError={(error) => {
                          logger.error('PDF load error', error, { url: selectedResource.url });
                        }}
                        loading={<p className="text-muted-foreground text-center py-8">A carregar PDF...</p>}
                        error={
                          <div className="text-center py-8">
                            <p className="text-destructive">Erro ao carregar PDF</p>
                            <p className="text-xs text-muted-foreground mt-2 max-w-md mx-auto break-all">
                              URL: {selectedResource.url}
                            </p>
                          </div>
                        }
                      >
                        <div className="flex flex-col items-center gap-6 py-6 px-6">
                          {Array.from({ length: numPages }, (_, i) => (
                            <div key={i} className="relative modern-pdf-page overflow-hidden rounded-lg shadow-sm" data-page-number={i + 1}>
                              <Page
                                pageNumber={i + 1}
                                width={pdfWidth ? pdfWidth * pdfScale : undefined}
                                renderTextLayer={true}
                                renderAnnotationLayer={true}
                              />
                              <span className="absolute bottom-3 right-4 text-[11px] text-muted-foreground/70 bg-card/90 backdrop-blur-sm px-2.5 py-1 rounded-md font-medium">
                                {i + 1} / {numPages}
                              </span>
                            </div>
                          ))}
                        </div>
                      </Document>
                    </div>
                  ) : (
                    <div className="flex-1 bg-gradient-to-br from-secondary/30 to-background overflow-y-auto">
                      <div className="p-6">
                        <section className="relative rounded-2xl overflow-hidden">
                          <div className="absolute inset-0">
                            <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%), radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%), linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)` }} />
                            <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
                          </div>
                          <div className="relative px-8 py-8">
                            <p className="text-muted-foreground mb-1 text-sm">Os teus materiais de estudo</p>
                            <h2 className="text-2xl font-semibold text-foreground mb-3">Recursos</h2>
                            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-4">Seleciona um ficheiro da lista lateral para o visualizar aqui.</p>
                            <div className="flex flex-wrap gap-2">
                              {['Visualizador de PDF', 'Zoom & miniaturas', 'Organização em pastas'].map(feat => (
                                <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                                  <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />{feat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </section>
                      </div>
                    </div>
                  )}

                  {/* Thumbnails panel — right side like TOC */}
                  {selectedResource && numPages > 0 && (
                    <div className={cn(
                      "shrink-0 border-l border-border/40 bg-card flex flex-col overflow-hidden",
                      "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      showThumbnails ? "w-40" : "w-8"
                    )}>
                      <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
                        <button
                          onClick={() => setShowThumbnails(!showThumbnails)}
                          className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/40 hover:text-foreground/70"
                          title={showThumbnails ? "Esconder miniaturas" : "Mostrar miniaturas"}
                        >
                          {showThumbnails
                            ? <ChevronRight className="h-3.5 w-3.5" />
                            : <ChevronLeft className="h-3.5 w-3.5" />}
                        </button>
                        <p className={cn(
                          "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
                          !showThumbnails ? "opacity-0" : "opacity-100"
                        )}>
                          Miniaturas
                        </p>
                      </div>
                      <div className={cn(
                        "overflow-y-auto flex-1 transition-opacity duration-200",
                        !showThumbnails ? "opacity-0 pointer-events-none" : "opacity-100"
                      )}>
                        <Document file={selectedResource.url} className="flex flex-col items-center gap-2 py-2 px-2">
                          {Array.from({ length: numPages }, (_, i) => (
                            <button
                              key={i}
                              className="shrink-0 flex flex-col items-center p-1 rounded-lg border-2 border-transparent hover:border-primary/50 transition-all duration-200"
                              onClick={() => {
                                const pageEl = pdfContainerRef.current?.querySelector(`[data-page-number="${i + 1}"]`);
                                pageEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                            >
                              <Page pageNumber={i + 1} width={116} renderTextLayer={false} renderAnnotationLayer={false} />
                              <span className="text-[10px] text-muted-foreground/60 mt-1 font-medium">{i + 1}</span>
                            </button>
                          ))}
                        </Document>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 bg-gradient-to-br from-secondary/30 to-background overflow-y-auto">
                <div className="p-6">
                  <section className="relative rounded-2xl overflow-hidden">
                    <div className="absolute inset-0">
                      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%), radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%), linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)` }} />
                      <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
                    </div>
                    <div className="relative px-8 py-8">
                      <p className="text-muted-foreground mb-1 text-sm">Os teus materiais de estudo</p>
                      <h2 className="text-2xl font-semibold text-foreground mb-3">Recursos</h2>
                      <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">Carrega PDFs, slides e documentos. Mantém todos os teus materiais organizados por pasta e acede a qualquer momento, diretamente no browser.</p>
                      <div className="flex flex-wrap gap-2 mb-5">
                        {['PDFs & slides', 'Visualizador integrado', 'Zoom & miniaturas', 'Organização em pastas'].map(feat => (
                          <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                            <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />{feat}
                          </span>
                        ))}
                      </div>
                      <Button size="sm" onClick={() => onUpload(null)} className="h-8 px-4 text-[13px]">
                        <Upload className="h-3.5 w-3.5 mr-1.5" />
                        Carregar ficheiro
                      </Button>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>

          {/* AI Panel — right drawer, animated */}
          {selectedResource && (
            <div
              className={cn(
                "shrink-0 border-l border-border bg-card overflow-hidden",
                "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                aiPanelCollapsed ? "w-0" : "w-[272px]"
              )}
            >
              <div
                className={cn(
                  "w-[272px] h-full overflow-y-auto",
                  "transition-opacity duration-[250ms]",
                  aiPanelCollapsed ? "opacity-0" : "opacity-100"
                )}
              >
                <AIPanel
                  noteId={selectedResource.id}
                  subjectId={subjectId}
                  noteContent={selectedResource.name}
                  onOpenSummary={() => {}}
                  onOpenQuiz={() => {}}
                  onOpenExercises={() => {}}
                />
              </div>
            </div>
          )}
        </div>
      </Panel>
    </PanelGroup>
  );
}
