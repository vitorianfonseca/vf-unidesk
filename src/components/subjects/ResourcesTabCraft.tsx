import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, LayoutGrid, X, File, ArrowLeft, Folder, FileText, Image as ImageIcon, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Document, Page } from 'react-pdf';
import type { ResourceFile, ResourceFolder } from './ResourceFolderItem';
import { cn } from '@/lib/utils';

interface ResourcesTabCraftProps {
  resourceFolders: ResourceFolder[];
  rootResources: ResourceFile[];
  selectedResource: ResourceFile | null;
  onResourceSelect: (file: ResourceFile | null) => void;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
}

export function ResourcesTabCraft({
  resourceFolders,
  rootResources,
  selectedResource,
  onResourceSelect,
  getFolderIcon,
  getFolderColor,
}: ResourcesTabCraftProps) {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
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

  // Get file icon based on type
  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return FileText;
    if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(ext || '')) return ImageIcon;
    if (['mp4', 'mov', 'avi'].includes(ext || '')) return Video;
    return File;
  };

  // Find folder by ID
  const findFolderById = (folders: ResourceFolder[], id: string): ResourceFolder | null => {
    for (const folder of folders) {
      if (folder.id === id) return folder;
      if (folder.subfolders?.length) {
        const found = findFolderById(folder.subfolders, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Get current folder and its contents
  const getCurrentFolder = () => {
    if (!currentFolderId) return null;
    return findFolderById(resourceFolders, currentFolderId);
  };

  const currentFolder = getCurrentFolder();
  const currentFolders = currentFolderId
    ? (currentFolder?.subfolders || [])
    : resourceFolders;
  const currentFiles = currentFolderId
    ? (currentFolder?.files || [])
    : rootResources;

  // Viewer for selected resource
  if (selectedResource) {
    const isPDF = selectedResource.name.toLowerCase().endsWith('.pdf');

    return (
      <div className="h-full w-full flex flex-col bg-[#FAFAF9]">
        {/* Craft-style Viewer Header - Minimal */}
        <div className="bg-white border-b border-gray-200 px-8 py-3 flex items-center gap-4 w-full">
          <Button
            onClick={() => onResourceSelect(null)}
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-gray-500 hover:text-gray-900 hover:bg-transparent"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <span className="flex-1 text-lg font-semibold text-gray-900 truncate">
            {selectedResource.name}
          </span>

          {isPDF && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setPdfScale(s => Math.max(0.5, s - 0.25))} className="h-8 px-2">
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600 min-w-[60px] text-center">
                {Math.round(pdfScale * 100)}%
              </span>
              <Button variant="ghost" size="sm" onClick={() => setPdfScale(s => Math.min(3, s + 0.25))} className="h-8 px-2">
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-gray-200" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowThumbnails(!showThumbnails)}
                className={cn("h-8 px-2", showThumbnails && "bg-gray-100")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        {/* Viewer Content */}
        <div className="flex-1 w-full overflow-y-auto" style={{ background: '#FAFAF9' }}>
          <div className="w-full max-w-5xl mx-auto px-8 py-8">
            {isPDF ? (
              <div ref={pdfContainerRef}>
                <Document
                  file={selectedResource.url}
                  onLoadSuccess={({ numPages: n }) => {
                    setNumPages(n);
                    if (pdfContainerRef.current) {
                      setPdfWidth(pdfContainerRef.current.clientWidth - 64);
                    }
                  }}
                  loading={<p className="text-gray-500 text-center py-8">A carregar PDF...</p>}
                  error={<p className="text-red-600 text-center py-8">Erro ao carregar PDF</p>}
                >
                  <div className="flex flex-col items-center gap-4">
                    {Array.from({ length: numPages }, (_, i) => (
                      <div key={i} className="relative shadow-lg rounded-lg overflow-hidden">
                        <Page
                          pageNumber={i + 1}
                          width={pdfWidth ? pdfWidth * pdfScale : undefined}
                          renderTextLayer={true}
                          renderAnnotationLayer={true}
                        />
                        <span className="absolute bottom-2 right-4 text-xs text-gray-600 bg-white/80 backdrop-blur-sm px-2 py-0.5 rounded">
                          {i + 1} / {numPages}
                        </span>
                      </div>
                    ))}
                  </div>
                </Document>
              </div>
            ) : (
              <div className="bg-white rounded-lg p-8 text-center">
                <File className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Pré-visualização não disponível para este tipo de ficheiro</p>
                <a
                  href={selectedResource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline mt-2 inline-block"
                >
                  Abrir ficheiro
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Gallery View
  return (
    <div className="craft-notes-gallery h-full flex flex-col bg-[#FAFAF9]">
      {/* Breadcrumbs */}
      {currentFolderId && (
        <div className="px-8 pt-4 pb-2">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <button
              onClick={() => setCurrentFolderId(null)}
              className="hover:text-gray-900 transition-colors"
            >
              Todos os recursos
            </button>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium">
              {currentFolder?.name || 'Pasta'}
            </span>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {/* Folders */}
        {currentFolders.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">
              PASTAS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {currentFolders.map((folder) => {
                const Icon = getFolderIcon(folder.icon_id || 'folder');
                const colorClass = getFolderColor(folder.color_id || 'default');

                return (
                  <button
                    key={folder.id}
                    onClick={() => setCurrentFolderId(folder.id)}
                    className="craft-folder-card group"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn("p-2 rounded-lg bg-gray-100 group-hover:bg-gray-200 transition-colors", colorClass)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">
                          {folder.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {folder.files.length} {folder.files.length === 1 ? 'ficheiro' : 'ficheiros'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Files */}
        {currentFiles.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 mb-3 tracking-wide">
              FICHEIROS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {currentFiles.map((file) => {
                const Icon = getFileIcon(file.name);

                return (
                  <button
                    key={file.id}
                    onClick={() => onResourceSelect(file)}
                    className="craft-note-card group text-left"
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <div className="p-2 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors">
                        <Icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">
                          {file.name}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {file.name.split('.').pop()?.toUpperCase() || 'FILE'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {currentFolders.length === 0 && currentFiles.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center py-12">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <Folder className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              Nenhum recurso ainda
            </h3>
            <p className="text-sm text-gray-500 max-w-xs">
              Carrega ficheiros ou cria pastas para organizar os teus recursos
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
