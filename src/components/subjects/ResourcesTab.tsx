import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { FolderPlus, Search, Upload, ZoomIn, ZoomOut, LayoutGrid, X, File, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  onMoveFile?: (fileId: string, targetFolderId: string | null) => void;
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
}: ResourcesTabProps) {
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(new Set());
  const [resourceSearchQuery, setResourceSearchQuery] = useState('');
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const [pdfWidth, setPdfWidth] = useState<number | undefined>(undefined);
  const [numPages, setNumPages] = useState<number>(0);
  const [pdfScale, setPdfScale] = useState<number>(1.0);
  const [showThumbnails, setShowThumbnails] = useState(false);

  // Reset PDF state when resource changes
  useEffect(() => {
    if (selectedResource) {
      setPdfScale(1.0);
    }
  }, [selectedResource]);

  // Observe PDF container size changes
  useEffect(() => {
    if (!pdfContainerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (width > 0) {
          setPdfWidth(width - 64);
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

  return (
    <PanelGroup direction="horizontal" className="flex-1 min-h-0">
      {/* Resources Sidebar */}
      <Panel
        defaultSize={20}
        minSize={18}
        maxSize={35}
        className="modern-notes-sidebar bg-card border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col min-w-0">
          {/* Search */}
          <div className="modern-search-container h-[56px] px-3 flex items-center gap-3 border-b border-border/50 shrink-0 min-w-0">
            <div className="relative flex-1 min-w-0 modern-search-wrapper">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50 transition-all duration-200" />
              <Input
                placeholder="Pesquisar recursos..."
                className="pl-9 h-9 text-sm border-border/60 focus:border-primary/40 transition-all duration-200 modern-search-input"
                value={resourceSearchQuery}
                onChange={(e) => setResourceSearchQuery(e.target.value)}
              />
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
                <p className="text-xs text-muted-foreground mb-6 max-w-[200px]">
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
              {filteredRootResources.length > 0 && (
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">Ficheiros</div>
              )}
              {filteredRootResources.map((file) => (
                <div
                  key={file.id}
                  className={cn(
                    "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[15px] transition-all duration-200 group cursor-grab active:cursor-grabbing",
                    selectedResource?.url === file.url
                      ? "bg-primary/5 text-foreground shadow-subtle modern-note-selected"
                      : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground active:scale-[0.99]"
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
                  <File className="h-4 w-4 shrink-0" />
                  <span className="truncate text-left flex-1">{file.name}</span>
                  <button
                    className="p-1 hover:bg-destructive/10 rounded-md transition-all duration-150 opacity-0 group-hover:opacity-100 hover:scale-110"
                    onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id, null); }}
                    title="Eliminar ficheiro"
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </button>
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

      {/* PDF Viewer - Modern */}
      <Panel className="bg-gradient-to-br from-secondary/30 to-background modern-editor-panel min-w-0 overflow-hidden">
        <div className="h-full flex flex-col min-h-0">
          {selectedResource ? (
            <>
              {/* Toolbar - Modern */}
              <div className="modern-editor-header h-[60px] px-6 flex items-center justify-between gap-4 bg-card/80 backdrop-blur-sm border-b border-border shrink-0 min-w-0">
                <span className="text-lg font-semibold truncate text-foreground min-w-0">{selectedResource.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => setPdfScale(s => Math.max(0.5, s - 0.25))}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground min-w-[60px] text-center">
                    {Math.round(pdfScale * 100)}%
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setPdfScale(s => Math.min(3, s + 0.25))}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-6 bg-border mx-2" />
                  <Button
                    variant={showThumbnails ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setShowThumbnails(!showThumbnails)}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onResourceSelect(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {/* PDF Content - Continuous Scroll */}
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
                      <div key={i} className="relative modern-pdf-page" data-page-number={i + 1}>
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
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center modern-empty-editor">
              <div className="text-center modern-empty-editor-content">
                <div className="modern-empty-editor-icon mb-4">
                  <File className="h-16 w-16 mx-auto text-muted-foreground/20" />
                </div>
                <p className="text-lg font-medium text-muted-foreground/60">Seleciona um ficheiro para visualizar</p>
                <p className="text-sm text-muted-foreground/40 mt-2">PDFs, imagens e outros ficheiros</p>
              </div>
            </div>
          )}
        </div>
      </Panel>

      {/* Thumbnails Panel */}
      {showThumbnails && selectedResource && numPages > 0 && (
        <>
          <PanelResizeHandle className="w-0.5 bg-transparent hover:bg-primary/40 hover:w-1 transition-all cursor-col-resize" />
          <Panel defaultSize={15} minSize={10} maxSize={25} className="bg-card border-l border-border overflow-hidden">
            <div className="h-full flex flex-col">
              <div className="h-[60px] px-3 flex items-center border-b border-border shrink-0">
                <span className="text-sm font-medium">Miniaturas</span>
              </div>
              <div className="relative flex-1">
                <div className="absolute inset-0 overflow-y-auto p-2">
                  <Document file={selectedResource.url} className="flex flex-col items-center">
                    {Array.from({ length: numPages }, (_, i) => (
                      <button
                        key={i}
                        className="mb-2 p-1.5 rounded-lg border-2 border-transparent hover:border-primary/50 transition-all duration-200 modern-pdf-thumbnail"
                        onClick={() => {
                          const pageEl = pdfContainerRef.current?.querySelector(`[data-page-number="${i + 1}"]`);
                          pageEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        <Page pageNumber={i + 1} width={120} renderTextLayer={false} renderAnnotationLayer={false} />
                        <span className="text-[11px] text-muted-foreground/70 mt-1.5 block text-center font-medium">{i + 1}</span>
                      </button>
                    ))}
                  </Document>
                </div>
              </div>
            </div>
          </Panel>
        </>
      )}
    </PanelGroup>
  );
}
