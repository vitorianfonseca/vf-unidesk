import { useEffect, useMemo, useRef, useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { FolderPlus, Search, Upload, ZoomIn, ZoomOut, LayoutGrid, X, File, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Document, Page } from 'react-pdf';
import { ResourceFolderItem, type ResourceFile, type ResourceFolder } from './ResourceFolderItem';
import { cn } from '@/lib/utils';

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
    <PanelGroup direction="horizontal" className="flex-1">
      {/* Resources Sidebar */}
      <Panel
        defaultSize={18}
        minSize={18}
        maxSize={35}
        className="bg-card border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col min-w-0">
          <div className="h-[52px] px-3 flex items-center gap-2 border-b border-border shrink-0 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar..."
                className="pl-8 h-9"
                value={resourceSearchQuery}
                onChange={(e) => setResourceSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 min-w-0">
            {/* Empty state */}
            {filteredResourceFolders.length === 0 && filteredRootResources.length === 0 && (
              <div className="flex flex-col items-center justify-center py-6 px-2 text-center animate-fade-in">
                <FolderPlus className="h-10 w-10 text-muted-foreground/30 mb-2 animate-bounce-in shrink-0" />
                <p className="text-sm font-medium text-muted-foreground mb-1 truncate w-full">
                  Ainda não tens recursos
                </p>
                <p className="text-xs text-muted-foreground/70 mb-3 line-clamp-2">
                  Cria uma pasta ou carrega um ficheiro
                </p>
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <Button size="sm" variant="outline" onClick={() => onUpload(null)} className="w-full truncate">
                    <Upload className="h-3 w-3 mr-1.5 shrink-0" />
                    <span className="truncate">Carregar ficheiros</span>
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
              />
            ))}

            {/* Root resources */}
            {filteredRootResources.length > 0 && (
              <div className="mt-2">
                {filteredRootResources.map((file) => (
                  <div
                    key={file.id}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[15px] transition-all duration-200 group cursor-pointer",
                      selectedResource?.url === file.url
                        ? "bg-secondary text-foreground shadow-sm"
                        : "hover:bg-secondary/50 text-muted-foreground active:scale-[0.99]"
                    )}
                    onClick={() => onResourceSelect(file)}
                    title={file.name}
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
            )}

            {/* New folder button */}
            <button
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[15px] text-muted-foreground hover:bg-secondary/50 transition-all duration-200 mt-2 active:scale-[0.98] whitespace-nowrap overflow-hidden"
              onClick={() => onCreateFolder(null)}
            >
              <FolderPlus className="h-4 w-4 shrink-0" />
              <span className="truncate">Nova pasta</span>
            </button>
          </div>
        </div>
      </Panel>

      <PanelResizeHandle className="w-0.5 bg-transparent hover:bg-primary/40 hover:w-1 transition-all cursor-col-resize" />

      {/* PDF Viewer */}
      <Panel className="bg-muted/30 min-w-0">
        <div className="h-full flex flex-col">
          {selectedResource ? (
            <>
              {/* Toolbar */}
              <div className="h-[52px] px-4 flex items-center justify-between bg-card border-b border-border shrink-0">
                <span className="text-lg font-semibold truncate">{selectedResource.name}</span>
                <div className="flex items-center gap-2">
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
                className="flex-1 overflow-auto p-4"
              >
                <Document
                  file={selectedResource.url}
                  onLoadSuccess={({ numPages: n }) => {
                    setNumPages(n);
                    if (pdfContainerRef.current) {
                      setPdfWidth(pdfContainerRef.current.clientWidth - 64);
                    }
                  }}
                  loading={<p className="text-muted-foreground text-center py-8">A carregar PDF...</p>}
                  error={<p className="text-destructive text-center py-8">Erro ao carregar PDF</p>}
                >
                  <div className="flex flex-col items-center gap-4">
                    {Array.from({ length: numPages }, (_, i) => (
                      <div key={i} className="relative" data-page-number={i + 1}>
                        <Page
                          pageNumber={i + 1}
                          width={pdfWidth ? pdfWidth * pdfScale : undefined}
                          renderTextLayer={true}
                          renderAnnotationLayer={true}
                        />
                        <span className="absolute bottom-2 right-4 text-xs text-muted-foreground bg-card/80 backdrop-blur-sm px-2 py-0.5 rounded">
                          {i + 1} / {numPages}
                        </span>
                      </div>
                    ))}
                  </div>
                </Document>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground animate-fade-in">
              <div className="text-center">
                <File className="h-12 w-12 mx-auto mb-3 opacity-20 animate-pulse-soft" />
                <p>Seleciona um ficheiro para visualizar</p>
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
              <div className="h-[52px] px-3 flex items-center border-b border-border shrink-0">
                <span className="text-sm font-medium">Miniaturas</span>
              </div>
              <div className="relative flex-1">
                <div className="absolute inset-0 overflow-y-auto p-2">
                  <Document file={selectedResource.url} className="flex flex-col items-center">
                    {Array.from({ length: numPages }, (_, i) => (
                      <button
                        key={i}
                        className="mb-2 p-1 rounded border-2 border-transparent hover:border-primary transition-colors"
                        onClick={() => {
                          const pageEl = pdfContainerRef.current?.querySelector(`[data-page-number="${i + 1}"]`);
                          pageEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        <Page pageNumber={i + 1} width={120} renderTextLayer={false} renderAnnotationLayer={false} />
                        <span className="text-xs text-muted-foreground mt-1 block text-center">{i + 1}</span>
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
