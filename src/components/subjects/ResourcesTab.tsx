import { useEffect, useState } from 'react';
import { ExternalLink, File, X } from 'lucide-react';
import type { ResourceFile } from '@/services/resource-folders.service';
import { PDFViewer } from './PDFViewer';
import { cn } from '@/lib/utils';
import './modern-notes.css';

interface ResourcesTabProps {
  resourceFiles: ResourceFile[];
  selectedFileId: string | null;
  onSelectFile: (id: string | null) => void;
  onUpload: () => void;
  subjectName?: string;
}

function isImage(type: string) {
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(type);
}

export function ResourcesTab({ resourceFiles, selectedFileId, onSelectFile, onUpload: _onUpload, subjectName }: ResourcesTabProps) {
  // VS Code-style open tabs
  const [openTabs, setOpenTabs] = useState<string[]>(selectedFileId ? [selectedFileId] : []);

  useEffect(() => {
    if (selectedFileId && !openTabs.includes(selectedFileId)) {
      setOpenTabs(prev => [...prev, selectedFileId!]);
    }
  }, [selectedFileId]);

  // Remove tabs for files that were deleted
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

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Subject name header — identical to NotesTab */}
      <div className="h-16 shrink-0 border-b border-border/40 bg-card flex items-center justify-center">
        {subjectName && (
          <span className="text-[17px] font-semibold text-foreground/75 tracking-tight truncate px-4">
            {subjectName}
          </span>
        )}
      </div>

      {/* Tab bar — shown when at least one file is open */}
      {openTabs.length > 0 && (
        <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card overflow-x-auto notes-tabbar">
          {openTabs.map(tabId => {
            const tabFile = resourceFiles.find(f => f.id === tabId);
            if (!tabFile) return null;
            const isActive = tabId === selectedFileId;
            return (
              <div
                key={tabId}
                role="button"
                onClick={() => onSelectFile(tabId)}
                className={cn(
                  'group flex items-center gap-1.5 px-3 border-r border-border/40 cursor-pointer shrink-0 max-w-[200px] min-w-0 relative',
                  'text-[14px] font-semibold transition-colors duration-100 select-none',
                  isActive
                    ? 'bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary'
                    : 'bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                )}
              >
                <span className="truncate flex-1 min-w-0">{tabFile.name}</span>
                <button
                  onClick={(e) => closeTab(tabId, e)}
                  className={cn(
                    'shrink-0 rounded p-0.5 transition-all',
                    isActive ? 'opacity-40 hover:opacity-100' : 'opacity-0 group-hover:opacity-100',
                    'hover:bg-foreground/10 text-muted-foreground hover:text-foreground'
                  )}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Content area */}
      {!file ? (
        <div className="flex-1 bg-muted/30 overflow-y-auto">
          <div className="p-6">
            <section className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0">
                <div
                  className="absolute inset-0"
                  style={{
                    background: `
                      radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%),
                      radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%),
                      linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
                    `
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
              </div>
              <div className="relative px-8 py-8">
                <p className="text-muted-foreground mb-1 text-sm">Os teus materiais de estudo</p>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Recursos</h2>
                <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">
                  Carrega PDFs, documentos Word, apresentações, imagens e muito mais.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['PDFs', 'Word & PowerPoint', 'Imagens', 'Excel'].map(feat => (
                    <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                      <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : file.type === 'pdf' ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <PDFViewer url={file.url} name={file.name} />
        </div>
      ) : isImage(file.type) ? (
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="shrink-0 h-11 flex items-center gap-3 px-4 bg-white border-b border-border/30 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <span className="text-[13px] font-medium text-foreground flex-1 truncate">{file.name}</span>
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir em nova aba"
              className="p-1.5 rounded-md hover:bg-foreground/[0.07] text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center p-8 bg-muted/20">
            <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.06),0_6px_24px_rgba(0,0,0,0.08)] p-6">
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-[calc(100vh-200px)] object-contain"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 gap-3 text-muted-foreground/50">
          <File className="h-12 w-12" />
          <p className="text-sm font-medium">Pré-visualização não disponível</p>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium rounded-lg border border-border hover:bg-foreground/[0.04] text-foreground transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir ficheiro
          </a>
        </div>
      )}
    </div>
  );
}
