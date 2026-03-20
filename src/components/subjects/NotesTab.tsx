import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Plus, FolderPlus, FileText, File, Sparkles, ChevronLeft, ChevronRight, X, Upload, Download, FilePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BlockEditor } from '@/components/editor/BlockEditor';
import type { HeadingItem, BlockEditorHandle } from '@/components/editor/BlockEditor';
import { NoteItem } from './NoteItem';
import { FolderItem } from './FolderItem';
import { HtmlNoteViewer } from './HtmlNoteViewer';
import type { HtmlNoteViewerHandle } from './HtmlNoteViewer';
import { cn } from '@/lib/utils';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import './modern-notes.css';

interface LocalNote {
  id: string;
  title: string;
  content: Json;
  content_type?: string;
  isPinned?: boolean;
  folder_id?: string;
  parent_id?: string | null;
}

interface NotesTabProps {
  notes: LocalNote[];
  selectedNote: LocalNote | null;
  selectedId: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onNoteSelect: (id: string) => void;
  onCreateNote: (folderId?: string) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onDeleteNote: (id: string, e?: React.MouseEvent) => void;
  onRenameNote: (id: string, title: string) => void;
  onUpdateNoteTitle: (id: string, title: string) => void;
  onUpdateNoteContent: (id: string, content: Json) => void;
  onCreateFolder: (parentId: string | null) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onSeedDemoData: () => void;
  onMoveNote?: (noteId: string, targetFolderId: string | null) => void;
  onMoveFolder?: (folderId: string, targetFolderId: string | null) => void;
  folderTree: any[];
  expandedFolders: Set<string>;
  toggleFolder: (id: string) => void;
  expandedNotes?: Set<string>;
  onToggleNoteExpand?: (id: string) => void;
  onCreateSubPage?: (parentId: string) => void;
  isReadMode: boolean;
  isLoading: boolean;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  subjectId?: string;
  activeTab?: 'notas' | 'avaliacoes';
  onTabChange?: (tab: 'notas' | 'avaliacoes') => void;
  /** When true, the left sidebar panel is hidden (sidebar rendered externally) */
  hideSidebar?: boolean;
  /** When true, the VS Code-style tab bar is hidden (tab bar rendered externally) */
  hideTabBar?: boolean;
  /** When true, the subject name in the top bar is hidden */
  hideSubjectBar?: boolean;
  /** Save HTML content to the note (persists content_type='html' to DB) */
  onImportHtml?: (noteId: string, html: string) => void;
  /** Import an HTML file as a new note */
  onImportHtmlFile?: (html: string) => void;
  subjectName?: string;
  onUploadResource?: () => void;
  /** Ref populated with a function to export the active note as markdown */
  exportNoteRef?: React.MutableRefObject<(() => void) | null>;
}

export function NotesTab({
  notes,
  selectedNote,
  selectedId,
  searchQuery,
  onSearchChange,
  onNoteSelect,
  onCreateNote,
  onTogglePin,
  onDeleteNote,
  onRenameNote,
  onUpdateNoteTitle,
  onUpdateNoteContent,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onSeedDemoData,
  onMoveNote,
  onMoveFolder,
  folderTree,
  expandedFolders,
  toggleFolder,
  expandedNotes = new Set(),
  onToggleNoteExpand,
  onCreateSubPage,
  isReadMode,
  isLoading,
  getFolderIcon,
  getFolderColor,
  subjectId,
  activeTab = 'notas',
  onTabChange,
  hideSidebar = false,
  hideTabBar = false,
  hideSubjectBar = false,
  onImportHtml,
  onImportHtmlFile,
  subjectName,
  onUploadResource,
  exportNoteRef,
}: NotesTabProps) {
  const isMobile = useIsMobile();
  const editorReadMode = isReadMode;
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activeHtmlHeadingId, setActiveHtmlHeadingId] = useState<string | null>(null);
  const editorHandleRef = useRef<BlockEditorHandle | null>(null);
  const htmlViewerRef = useRef<HtmlNoteViewerHandle | null>(null);

  // ── Note order (localStorage-persisted per subject) ──────────────────────
  const orderKey = `note-order:root:${subjectId}`;
  const [rootNoteOrder, setRootNoteOrder] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(orderKey) || '[]'); } catch { return []; }
  });
  const [rootDropIndex, setRootDropIndex] = useState<number | null>(null);

  const applyOrder = useCallback((list: LocalNote[], order: string[]) => {
    if (!order.length) return list;
    const map = new Map(list.map(n => [n.id, n]));
    const sorted: LocalNote[] = order.flatMap(id => map.has(id) ? [map.get(id)!] : []);
    list.forEach(n => { if (!order.includes(n.id)) sorted.push(n); });
    return sorted;
  }, []);

  const handleRootReorder = useCallback((draggedId: string, atIndex: number) => {
    setRootNoteOrder(prev => {
      const list = applyOrder(
        notes.filter(n => !n.isPinned && !n.folder_id && !n.parent_id),
        prev
      );
      const filtered = list.filter(n => n.id !== draggedId);
      filtered.splice(atIndex, 0, list.find(n => n.id === draggedId)!);
      const next = filtered.map(n => n.id);
      localStorage.setItem(orderKey, JSON.stringify(next));
      return next;
    });
  }, [notes, applyOrder, orderKey]);

  const handleExportMarkdown = async () => {
    if (!selectedNote || !editorHandleRef.current) return;
    const md = await editorHandleRef.current.exportMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedNote.title || 'nota'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Expose export function to parent via ref
  useEffect(() => {
    if (exportNoteRef) exportNoteRef.current = handleExportMarkdown;
  }, [selectedNote, exportNoteRef]);

  const handleExportPdf = () => {
    window.print();
  };

  // Upload handler for inline images in the editor.
  // Uploads to the subject-files bucket and returns a public URL.
  // The subject-files bucket must have public read access enabled in Supabase.
  const uploadNoteImage = useCallback(async (file: File): Promise<string> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const path = `${user.id}/note-images/${subjectId ?? 'general'}/${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from('subject-files').upload(path, file, { upsert: false });
    if (error) throw error;
    return supabase.storage.from('subject-files').getPublicUrl(path).data.publicUrl;
  }, [subjectId]);
  const htmlInputRef = useRef<HTMLInputElement>(null);

  const handleHtmlFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const html = ev.target?.result as string;
      if (html) onImportHtmlFile?.(html);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // VS Code-style open tabs
  const [openTabs, setOpenTabs] = useState<string[]>(selectedId ? [selectedId] : []);
  useEffect(() => {
    if (selectedId && !openTabs.includes(selectedId)) {
      setOpenTabs(prev => [...prev, selectedId]);
    }
  }, [selectedId]);
  useEffect(() => {
    if (isLoading) return;
    setOpenTabs(prev => prev.filter(id => notes.some(n => n.id === id)));
  }, [notes, isLoading]);
  const closeTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = openTabs.filter(id => id !== tabId);
    setOpenTabs(newTabs);
    if (selectedId === tabId) {
      if (newTabs.length > 0) {
        const idx = openTabs.indexOf(tabId);
        onNoteSelect(newTabs[Math.min(idx, newTabs.length - 1)]);
      } else {
        onNoteSelect('');
      }
    }
  };

  // TOC collapsed state
  const [tocCollapsed, setTocCollapsed] = useState(false);

  // Active heading for TOC highlight
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  useEffect(() => {
    const editorEl = document.querySelector('.bn-editor');
    if (!editorEl || headings.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeadingId(entry.target.textContent?.trim() ?? null);
            break;
          }
        }
      },
      { rootMargin: '-10% 0px -70% 0px', threshold: 0 }
    );
    editorEl.querySelectorAll('h1,h2,h3,h4').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [headings, selectedNote?.id]);

  const scrollToHeading = (headingId: string) => {
    if (selectedNote?.content_type === 'html') {
      htmlViewerRef.current?.scrollToHeading(headingId);
      return;
    }
    const headingEls = document.querySelectorAll('.bn-editor h1, .bn-editor h2, .bn-editor h3, .bn-editor h4');
    for (const h of headingEls) {
      if (h.textContent?.trim() === headingId) {
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
  };

  const filteredNotes = notes.filter(n =>
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned && !n.folder_id);
  // Root notes exclude sub-pages (parent_id set) — those render under their parent
  const rootNotesRaw = filteredNotes.filter(n => !n.isPinned && !n.folder_id && !n.parent_id);
  const rootNotes = useMemo(() => applyOrder(rootNotesRaw, rootNoteOrder), [rootNotesRaw, rootNoteOrder, applyOrder]);

  // Map of noteId → direct child notes (sub-pages)
  const childNotesByParent = useMemo(() => {
    const map = new Map<string, LocalNote[]>();
    filteredNotes.forEach(n => {
      if (n.parent_id) {
        if (!map.has(n.parent_id)) map.set(n.parent_id, []);
        map.get(n.parent_id)!.push(n);
      }
    });
    return map;
  }, [filteredNotes]);

  // Recursive render for a note + its sub-pages
  const renderNote = (n: LocalNote, depth = 0): React.ReactNode => {
    const children = childNotesByParent.get(n.id) ?? [];
    const isExpanded = expandedNotes.has(n.id);
    return (
      <div key={n.id} style={depth > 0 ? { paddingLeft: `${depth * 14}px` } : undefined}>
        <NoteItem
          note={n}
          isSelected={selectedId === n.id}
          onSelect={() => onNoteSelect(n.id)}
          onTogglePin={e => onTogglePin(n.id, e)}
          onDelete={e => onDeleteNote(n.id, e)}
          onRename={() => onRenameNote(n.id, n.title)}
          hasChildren={children.length > 0}
          isExpanded={isExpanded}
          onToggleExpand={() => onToggleNoteExpand?.(n.id)}
          onCreateSubPage={() => onCreateSubPage?.(n.id)}
          isReadMode={isReadMode}
        />
        {isExpanded && children.map(child => renderNote(child, depth + 1))}
      </div>
    );
  };

  // ─── Mobile layout ──────────────────────────────────────────────────────────
  if (isMobile) {
    // Editor view — a note is selected
    if (selectedNote) {
      return (
        <div className="flex flex-col h-full overflow-hidden">
          {/* Mobile editor top bar */}
          <div className="h-11 shrink-0 border-b border-border/40 bg-card flex items-center gap-2 px-3">
            <button
              onClick={() => onNoteSelect('')}
              className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold truncate flex-1">{selectedNote.title || 'Sem título'}</span>
            {selectedNote.content_type !== 'html' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors" title="Exportar">
                    <Download className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={handleExportMarkdown}>
                    <FileText className="mr-2 h-4 w-4" />
                    Markdown (.md)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportPdf}>
                    <Download className="mr-2 h-4 w-4" />
                    PDF (imprimir)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Editor content */}
          {selectedNote.content_type === 'html' ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden" style={{background: `radial-gradient(ellipse 70% 60% at 110% -10%, hsl(var(--primary) / 0.18), transparent 55%), radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%), radial-gradient(ellipse 70% 60% at -10% 110%, hsl(var(--primary) / 0.18), transparent 55%), linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)`}}>
              <HtmlNoteViewer
                html={(selectedNote.content as { html?: string } | null)?.html ?? ''}
                noteId={selectedNote.id}
                onUpdateHtml={(id, newHtml) => onUpdateNoteContent(id, { html: newHtml } as any)}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto modern-editor-content note-printable">
              <BlockEditor
                key={selectedNote.id}
                content={selectedNote.content}
                onChange={content => onUpdateNoteContent(selectedNote.id, content)}
                readOnly={editorReadMode}
                onHeadingsChange={setHeadings}
                uploadFile={uploadNoteImage}
                onReady={handle => { editorHandleRef.current = handle; }}
                onCreateSubPage={!isReadMode && onCreateSubPage ? () => onCreateSubPage(selectedNote.id) : undefined}
              />
            </div>
          )}
        </div>
      );
    }

    // List view — no note selected, show the notes sidebar full-screen
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Slim notes header — just label + add button */}
        <div className="h-10 flex items-center justify-between px-4 border-b border-border/30 shrink-0">
          <span className="text-[13px] font-semibold uppercase tracking-widest text-muted-foreground/50">Notas</span>
          {!isReadMode && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" title="Nova nota ou pasta">
                  <Plus className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => onCreateNote()}>
                  <FileText className="mr-2 h-3.5 w-3.5" />
                  Nova nota
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onCreateFolder(null)}>
                  <FolderPlus className="mr-2 h-3.5 w-3.5" />
                  Nova pasta
                </DropdownMenuItem>
                {onImportHtmlFile && (<>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => htmlInputRef.current?.click()}>
                    <Upload className="mr-2 h-3.5 w-3.5" />
                    Importar HTML
                  </DropdownMenuItem>
                </>)}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Notes tree */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pt-3 pb-1 px-2 notion-sidebar-list">
          {isLoading ? (
            <div className="space-y-0.5 px-1 py-1">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />
              ))}
            </div>
          ) : (
            <div className="modern-notes-appear">
              {folderTree.length === 0 && notes.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 px-3 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-7 w-7 text-muted-foreground/40" />
                  </div>
                  <p className="text-sm font-semibold text-foreground/70 mb-1">Sem notas ainda</p>
                  <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Cria a tua primeira nota ou gera uma com IA a partir dos teus PDFs.</p>
                  {!isReadMode && (
                    <div className="flex flex-col gap-2 w-full">
                      <Button size="sm" onClick={() => onCreateNote()} className="w-full">
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Nova nota
                      </Button>
                      <button onClick={onSeedDemoData} className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors flex items-center justify-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Dados de exemplo
                      </button>
                    </div>
                  )}
                </div>
              )}
              {pinnedNotes.map(n => renderNote(n, 0))}
              {folderTree.map(folder => (
                <FolderItem
                  key={folder.id}
                  folder={folder}
                  expanded={expandedFolders.has(folder.id)}
                  onToggle={() => toggleFolder(folder.id)}
                  selectedNoteId={selectedId}
                  onNoteSelect={onNoteSelect}
                  onTogglePin={onTogglePin}
                  onDeleteNote={onDeleteNote}
                  onRenameNote={onRenameNote}
                  onCreateNote={() => onCreateNote(folder.id)}
                  onCreateSubfolder={() => onCreateFolder(folder.id)}
                  onRenameFolder={() => onRenameFolder(folder.id, folder.name)}
                  onDeleteFolder={() => onDeleteFolder(folder.id)}
                  isReadMode={isReadMode}
                  getFolderIcon={getFolderIcon}
                  getFolderColor={getFolderColor}
                  expandedFolders={expandedFolders}
                  toggleFolder={toggleFolder}
                  onMoveNote={onMoveNote}
                  onMoveFolder={onMoveFolder}
                />
              ))}
              <div>
                {rootNotes.map((n, idx) => (
                  <React.Fragment key={n.id}>
                    {renderNote(n, 0)}
                    <div
                      className={cn("mx-2 rounded-full transition-all duration-100", rootDropIndex === idx + 1 ? "h-0.5 bg-primary my-0.5" : "h-px bg-transparent")}
                      onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.stopPropagation(); setRootDropIndex(idx + 1); } }}
                      onDragLeave={() => setRootDropIndex(null)}
                      onDrop={e => { e.preventDefault(); e.stopPropagation(); setRootDropIndex(null); const id = e.dataTransfer.getData('application/note-id'); if (id) handleRootReorder(id, idx + 1); }}
                    />
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  // ─── End mobile layout ───────────────────────────────────────────────────────

  return (
    <div className="flex h-full overflow-hidden">
      {/* Hidden HTML file importer */}
      <input
        ref={htmlInputRef}
        type="file"
        accept=".html,.htm"
        className="hidden"
        onChange={handleHtmlFileChange}
      />
      <PanelGroup direction="horizontal" className="flex-1 min-w-0">
        {/* Notes Sidebar — hidden when rendered externally (e.g. inside AppSidebar) */}
        {!hideSidebar && (<>
        <Panel
          defaultSize={20}
          minSize={14}
          maxSize={32}
          className="notion-sidebar border-r border-border overflow-hidden"
        >
          <div className="h-full flex flex-col">
            {/* Sidebar header */}
            <div className="shrink-0">
              <div className="h-11 flex items-stretch px-2 border-b border-border/40 bg-card">
                <div className="flex items-center flex-1 gap-1 p-1">
                  <button
                    onClick={() => onTabChange?.('notas')}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[14px] font-semibold transition-all duration-150",
                      activeTab === 'notas'
                        ? "bg-foreground/[0.07] text-foreground"
                        : "text-foreground/40 hover:text-foreground/65 hover:bg-foreground/[0.04]"
                    )}
                  >
                    <FileText className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                    Páginas
                  </button>
                </div>
                {activeTab === 'notas' && !isReadMode && (
                  <div className="flex items-center gap-0.5 pr-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="h-6 w-6 flex items-center justify-center rounded text-foreground/35 hover:text-foreground hover:bg-foreground/[0.06] transition-colors"
                          title="Nova nota ou pasta"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => onCreateNote()}>
                          <FileText className="mr-2 h-3.5 w-3.5" />
                          Nova nota
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onCreateFolder(null)}>
                          <FolderPlus className="mr-2 h-3.5 w-3.5" />
                          Nova pasta
                        </DropdownMenuItem>
                        {onImportHtmlFile && (<>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => htmlInputRef.current?.click()}>
                            <Upload className="mr-2 h-3.5 w-3.5" />
                            Importar HTML
                          </DropdownMenuItem>
                        </>)}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            </div>

            {/* Notes tree */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden pt-3 pb-1 px-2 notion-sidebar-list">
              {isLoading ? (
                <div className="space-y-0.5 px-1 py-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />
                  ))}
                </div>
              ) : (
                <div className="modern-notes-appear">
                  {/* Empty state */}
                  {folderTree.length === 0 && notes.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-10 px-3 text-center">
                      <div className="w-14 h-14 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto mb-4">
                        <FileText className="h-7 w-7 text-muted-foreground/40" />
                      </div>
                      <p className="text-sm font-semibold text-foreground/70 mb-1">Sem notas ainda</p>
                      <p className="text-xs text-muted-foreground mb-4 leading-relaxed">Cria a tua primeira nota ou gera uma com IA a partir dos teus PDFs.</p>
                      {!isReadMode && (
                        <div className="flex flex-col gap-2 w-full">
                          <Button size="sm" onClick={() => onCreateNote()} className="w-full">
                            <Plus className="h-3.5 w-3.5 mr-1.5" />
                            Nova nota
                          </Button>
                          <button
                            onClick={onSeedDemoData}
                            className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors flex items-center justify-center gap-1"
                          >
                            <Sparkles className="h-3 w-3" />
                            Dados de exemplo
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Pinned notes */}
                  {pinnedNotes.map(n => renderNote(n, 0))}

                  {/* Folders */}
                  {folderTree.map(folder => (
                    <FolderItem
                      key={folder.id}
                      folder={folder}
                      expanded={expandedFolders.has(folder.id)}
                      onToggle={() => toggleFolder(folder.id)}
                      selectedNoteId={selectedId}
                      onNoteSelect={onNoteSelect}
                      onTogglePin={onTogglePin}
                      onDeleteNote={onDeleteNote}
                      onRenameNote={onRenameNote}
                      onCreateNote={() => onCreateNote(folder.id)}
                      onCreateSubfolder={() => onCreateFolder(folder.id)}
                      onRenameFolder={() => onRenameFolder(folder.id, folder.name)}
                      onDeleteFolder={() => onDeleteFolder(folder.id)}
                      isReadMode={isReadMode}
                      getFolderIcon={getFolderIcon}
                      getFolderColor={getFolderColor}
                      expandedFolders={expandedFolders}
                      toggleFolder={toggleFolder}
                      onMoveNote={onMoveNote}
                    />
                  ))}

                  {/* Root notes — with reorder drop zones */}
                  <div>
                    {/* Drop zone before first note */}
                    <div
                      className={cn("mx-2 rounded-full transition-all duration-100", rootDropIndex === 0 ? "h-0.5 bg-primary my-0.5" : "h-px bg-transparent")}
                      onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.stopPropagation(); setRootDropIndex(0); } }}
                      onDragLeave={() => setRootDropIndex(null)}
                      onDrop={e => { e.preventDefault(); e.stopPropagation(); setRootDropIndex(null); const id = e.dataTransfer.getData('application/note-id'); const src = e.dataTransfer.getData('application/note-folder'); if (id) { if (src) onMoveNote?.(id, null); handleRootReorder(id, 0); } }}
                    />
                    {rootNotes.map((n, idx) => (
                      <React.Fragment key={n.id}>
                        {renderNote(n, 0)}
                        <div
                          className={cn("mx-2 rounded-full transition-all duration-100", rootDropIndex === idx + 1 ? "h-0.5 bg-primary my-0.5" : "h-px bg-transparent")}
                          onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.stopPropagation(); setRootDropIndex(idx + 1); } }}
                          onDragLeave={() => setRootDropIndex(null)}
                          onDrop={e => { e.preventDefault(); e.stopPropagation(); setRootDropIndex(null); const id = e.dataTransfer.getData('application/note-id'); const src = e.dataTransfer.getData('application/note-folder'); if (id) { if (src) onMoveNote?.(id, null); handleRootReorder(id, idx + 1); } }}
                        />
                      </React.Fragment>
                    ))}
                    {/* Folder → root drop zone (invisible, captures folder drag to move it to root) */}
                    <div
                      className="min-h-[8px]"
                      onDragOver={e => { if (e.dataTransfer.types.includes('application/folder-id')) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } }}
                      onDrop={e => { e.preventDefault(); const fid = e.dataTransfer.getData('application/folder-id'); if (fid) onMoveFolder?.(fid, null); }}
                    />
                  </div>

                </div>
              )}
            </div>
          </div>
        </Panel>
        <PanelResizeHandle className="modern-resize-handle w-px cursor-col-resize relative" />
        </>)}

        {/* Editor */}
        <Panel className="modern-editor-panel">
          <div className="h-full flex flex-col min-h-0">

            {/* Top bar — only shown when not controlled externally */}
            {!hideSubjectBar && (
              <div className="h-12 shrink-0 border-b border-border/40 bg-card flex items-center px-3">
                <div className="flex-1" />
                {subjectName && (
                  <span className="text-[17px] font-semibold text-foreground/75 tracking-tight truncate">{subjectName}</span>
                )}
                <div className="flex-1 flex items-center justify-end">
                  {selectedNote && selectedNote.content_type !== 'html' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors" title="Exportar nota">
                          <Download className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={handleExportMarkdown}>
                          <FileText className="mr-2 h-4 w-4" />
                          Markdown (.md)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleExportPdf}>
                          <Download className="mr-2 h-4 w-4" />
                          PDF (imprimir)
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            )}

            {/* Tab bar */}
            {!hideTabBar && openTabs.length > 0 && (
              <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card overflow-x-auto notes-tabbar">
                {openTabs.map(tabId => {
                  const note = notes.find(n => n.id === tabId);
                  if (!note) return null;
                  const isActive = tabId === selectedId;
                  return (
                    <div
                      key={tabId}
                      role="button"
                      onClick={() => onNoteSelect(tabId)}
                      className={cn(
                        "group flex items-center gap-1.5 px-3 border-r border-border/40 cursor-pointer shrink-0 max-w-[180px] min-w-0 relative",
                        "text-[14px] font-semibold transition-colors duration-100 select-none",
                        isActive
                          ? "bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
                          : "bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      )}
                    >
                      <span className="truncate flex-1 min-w-0">{note.title || 'Sem título'}</span>
                      <button
                        onClick={(e) => closeTab(tabId, e)}
                        className={cn(
                          "shrink-0 rounded p-0.5 transition-all",
                          isActive ? "opacity-40 hover:opacity-100" : "opacity-0 group-hover:opacity-100",
                          "hover:bg-foreground/10 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedNote ? (
              selectedNote.content_type === 'html' ? (
                <div className="flex-1 min-h-0 flex overflow-hidden">
                  <div className="flex-1 overflow-y-auto modern-editor-content note-printable">
                    <HtmlNoteViewer
                      ref={htmlViewerRef}
                      html={(selectedNote.content as { html?: string } | null)?.html ?? ''}
                      noteId={selectedNote.id}
                      onUpdateHtml={(id, newHtml) => onUpdateNoteContent(id, { html: newHtml } as any)}
                      onHeadingsChange={setHeadings}
                      onActiveHeadingChange={setActiveHtmlHeadingId}
                    />
                  </div>
                  {/* Table of Contents */}
                  <div className={cn(
                    "shrink-0 border-l border-border/40 notes-toc bg-card flex flex-col overflow-hidden",
                    "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    tocCollapsed ? "w-8" : "w-56"
                  )}>
                    <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
                      <button
                        onClick={() => setTocCollapsed(!tocCollapsed)}
                        className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/60 hover:text-foreground/80"
                        title={tocCollapsed ? "Mostrar índice" : "Esconder índice"}
                      >
                        {tocCollapsed ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                      </button>
                      <p className={cn("text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70 flex-1 text-right whitespace-nowrap transition-opacity duration-200", tocCollapsed ? "opacity-0" : "opacity-100")}>
                        Índice
                      </p>
                    </div>
                    <nav className={cn("p-3 space-y-0.5 overflow-y-auto flex-1 transition-opacity duration-200", tocCollapsed ? "opacity-0 pointer-events-none" : "opacity-100")}>
                      {headings.length === 0 ? (
                        <p className="text-[13px] text-muted-foreground/75 text-center pt-4 leading-relaxed">
                          Sem cabeçalhos<br />nesta nota
                        </p>
                      ) : headings.map((h) => {
                        const isActive = activeHtmlHeadingId === h.id;
                        return (
                          <button
                            key={h.id}
                            onClick={() => scrollToHeading(h.id)}
                            title={h.text}
                            className={cn(
                              "w-full text-left rounded-md py-1 px-2 transition-all duration-200",
                              isActive
                                ? "text-primary font-semibold"
                                : "text-foreground/70 hover:text-foreground hover:bg-secondary/60",
                              h.level === 1 && "text-[15px]",
                              h.level === 2 && "text-[14px]",
                              h.level === 3 && "text-[13px] opacity-80",
                              h.level === 4 && "text-[12px] opacity-70"
                            )}
                            style={{ paddingLeft: `${(h.level - 1) * 10 + 8}px` }}
                          >
                            <span className="truncate block">{h.text}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 flex overflow-hidden">
                  {/* Scrollable canvas */}
                  <div className="flex-1 overflow-y-auto modern-editor-content note-printable">
                  <div className="note-sheet">
                    <BlockEditor
                      key={selectedNote.id}
                      content={selectedNote.content}
                      onChange={content => onUpdateNoteContent(selectedNote.id, content)}
                      readOnly={editorReadMode}
                      onHeadingsChange={setHeadings}
                      onReady={handle => { editorHandleRef.current = handle; }}
                      onCreateSubPage={!isReadMode && onCreateSubPage ? () => onCreateSubPage(selectedNote.id) : undefined}
                    />
                  </div>
                  </div>

                  {/* Table of Contents — always visible */}
                  <div className={cn(
                    "shrink-0 border-l border-border/40 notes-toc bg-card flex flex-col overflow-hidden",
                    "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    tocCollapsed ? "w-8" : "w-56"
                  )}>
                    {/* Header */}
                    <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
                      <button
                        onClick={() => setTocCollapsed(!tocCollapsed)}
                        className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/60 hover:text-foreground/80"
                        title={tocCollapsed ? "Mostrar índice" : "Esconder índice"}
                      >
                        {tocCollapsed
                          ? <ChevronLeft className="h-3.5 w-3.5" />
                          : <ChevronRight className="h-3.5 w-3.5" />}
                      </button>
                      <p className={cn(
                        "text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
                        tocCollapsed ? "opacity-0" : "opacity-100"
                      )}>
                        Índice
                      </p>
                    </div>
                    {/* Nav */}
                    <nav className={cn(
                      "p-3 space-y-0.5 overflow-y-auto flex-1 transition-opacity duration-200",
                      tocCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"
                    )}>
                      {headings.length === 0 ? (
                        <p className="text-[13px] text-muted-foreground/75 text-center pt-4 leading-relaxed">
                          Adiciona cabeçalhos<br />para ver o índice
                        </p>
                      ) : headings.map((h) => {
                        const isActive = activeHeadingId === h.id || activeHeadingId === h.text;
                        return (
                          <button
                            key={h.id}
                            onClick={() => scrollToHeading(h.id)}
                            title={h.text}
                            className={cn(
                              "w-full text-left rounded-md py-1 px-2 transition-all duration-200",
                              isActive
                                ? "text-primary font-semibold"
                                : "text-foreground/70 hover:text-foreground hover:bg-secondary/60",
                              h.level === 1 && "text-[15px]",
                              h.level === 2 && "text-[14px]",
                              h.level === 3 && "text-[13px] opacity-80"
                            )}
                            style={{ paddingLeft: `${(h.level - 1) * 10 + 8}px` }}
                          >
                            <span className="truncate block">{h.text}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </div>
              )
            ) : (
              <div className="flex-1 bg-muted/30 overflow-y-auto">
                <div className="p-6">
                  <section className="relative rounded-2xl overflow-hidden">
                    <div className="absolute inset-0">
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `
                            radial-gradient(ellipse 70% 60% at 110% -10%, hsl(var(--primary) / 0.18), transparent 55%),
                            radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%),
                            linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
                          `
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
                    </div>
                    <div className="relative px-4 sm:px-8 py-6 sm:py-8">
                      <p className="text-muted-foreground mb-1 text-sm">O teu espaço de estudo</p>
                      <h2 className="text-2xl font-semibold text-foreground mb-3">Notas & Recursos</h2>
                      <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">
                        Cria notas com texto formatado, blocos de código e equações. Guarda também ficheiros, PDFs e slides como recursos da cadeira.
                      </p>
                      <div className="flex flex-wrap gap-2 mb-5">
                        {['Texto rico & cabeçalhos', 'Código & equações', 'PDFs & slides', 'Organização em pastas'].map(feat => (
                          <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                            <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                            {feat}
                          </span>
                        ))}
                      </div>
                      {!isReadMode && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <Button size="sm" onClick={() => onCreateNote()} className="h-10 px-5 text-[0.9375rem]">
                            <Plus className="h-4 w-4 mr-1.5" />
                            Nova nota
                          </Button>
                          {onUploadResource && (
                            <Button size="sm" variant="outline" onClick={onUploadResource} className="h-10 px-5 text-[0.9375rem]">
                              <Plus className="h-4 w-4 mr-1.5" />
                              Adicionar recurso
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        </Panel>

      </PanelGroup>
    </div>
  );
}
