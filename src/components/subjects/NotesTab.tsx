import React, { useState, useEffect } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Plus, FolderPlus, FileText, Folder, Search, Sparkles, Bot, PanelRightClose, X, ChevronLeft, ChevronRight, WandSparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';
import type { HeadingItem } from '@/components/editor/RichEditor';
import { NoteItem } from './NoteItem';
import { FolderItem } from './FolderItem';
import { HtmlNoteViewer } from './HtmlNoteViewer';
import { AIPanel, SummaryGenerator, QuizGenerator, QuizPlayer, ExerciseGenerator } from '@/components/ai';
import { cn } from '@/lib/utils';
import type { Json } from '@/integrations/supabase/types';
import './modern-notes.css';

interface LocalNote {
  id: string;
  title: string;
  content: Json;
  content_type?: string;
  isPinned?: boolean;
  folder_id?: string;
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
  folderTree: any[];
  expandedFolders: Set<string>;
  toggleFolder: (id: string) => void;
  isReadMode: boolean;
  isLoading: boolean;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
  subjectId?: string;
  activeTab?: 'notas' | 'recursos' | 'avaliacoes';
  onTabChange?: (tab: 'notas' | 'recursos' | 'avaliacoes') => void;
  /** When true, the left sidebar panel is hidden (sidebar rendered externally) */
  hideSidebar?: boolean;
  onGenerateWithAi?: () => void;
  /** Save HTML content to the note (persists content_type='html' to DB) */
  onImportHtml?: (noteId: string, html: string) => void;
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
  onUpdateNoteContent,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onSeedDemoData,
  onMoveNote,
  folderTree,
  expandedFolders,
  toggleFolder,
  isReadMode,
  isLoading,
  getFolderIcon,
  getFolderColor,
  subjectId,
  activeTab = 'notas',
  onTabChange,
  hideSidebar = false,
  onGenerateWithAi,
  onImportHtml,
}: NotesTabProps) {
  const editorReadMode = isReadMode;
  const [headings, setHeadings] = useState<HeadingItem[]>([]);

  // Toolbar portal — callback ref fires whenever the div mounts/unmounts,
  // ensuring toolbarEl is always set even if selectedNote changes after mount.
  const [toolbarEl, setToolbarEl] = useState<HTMLDivElement | null>(null);

  // DEV: paste HTML and save it to the current note
  const [devHtmlInputting, setDevHtmlInputting] = useState(false);
  const [devHtmlDraft, setDevHtmlDraft] = useState('');

  // TOC collapsed state
  const [tocCollapsed, setTocCollapsed] = useState(false);

  // Active heading for TOC highlight
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  useEffect(() => {
    const editorEl = document.querySelector('.simple-editor-embed .tiptap');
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

  // AI Panel state (collapsed by default)
  const [aiPanelCollapsed, setAiPanelCollapsed] = useState(true);

  // VS Code-style open tabs
  const [openTabs, setOpenTabs] = useState<string[]>(selectedId ? [selectedId] : []);

  // Add tab when a new note is selected
  useEffect(() => {
    if (selectedId && !openTabs.includes(selectedId)) {
      setOpenTabs(prev => [...prev, selectedId]);
    }
  }, [selectedId]);

  // Remove tabs for notes that no longer exist (deleted)
  // Skip while loading — otherwise the empty [] wipes tabs before notes arrive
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

  const scrollToHeading = (headingText: string) => {
    const headings = document.querySelectorAll('.tiptap h1, .tiptap h2, .tiptap h3, .tiptap h4, .tiptap h5, .tiptap h6');
    for (const h of headings) {
      if (h.textContent === headingText) {
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
  };

  // AI features state
  const [showSummary, setShowSummary] = useState(false);
  const [showQuizGenerator, setShowQuizGenerator] = useState(false);
  const [showQuizPlayer, setShowQuizPlayer] = useState(false);
  const [showExercises, setShowExercises] = useState(false);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  // Get note content as string for AI
  const getNoteContentString = (): string => {
    if (!selectedNote?.content) return '';
    try {
      const content = typeof selectedNote.content === 'string'
        ? JSON.parse(selectedNote.content)
        : selectedNote.content;

      // Tiptap format: { type: 'doc', content: [...] }
      if (content && typeof content === 'object' && content.type === 'doc' && Array.isArray(content.content)) {
        return extractTiptapText(content.content);
      }

      // BlockNote format (array of blocks)
      if (Array.isArray(content)) {
        return content.map((block: any) => {
          if (block.content) {
            if (Array.isArray(block.content)) {
              return block.content.map((c: any) => c.text || '').join(' ');
            }
            return block.content;
          }
          return '';
        }).join('\n');
      }
      return '';
    } catch {
      return '';
    }
  };

  const extractTiptapText = (nodes: any[]): string => {
    return nodes.map(node => {
      if (node.type === 'text') return node.text || '';
      if (node.content) return extractTiptapText(node.content);
      return '';
    }).filter(Boolean).join('\n');
  };

  const filteredNotes = notes.filter(n =>
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned && !n.folder_id);
  const rootNotes = filteredNotes.filter(n => !n.isPinned && !n.folder_id);

  return (
    <>
    <div className="flex h-full overflow-hidden">
    <PanelGroup direction="horizontal" className="flex-1 min-w-0">
      {/* Notes Sidebar — hidden when rendered externally (e.g. inside AppSidebar) */}
      {!hideSidebar && (<>
      <Panel
        defaultSize={17}
        minSize={13}
        maxSize={30}
        className="notion-sidebar border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col">
          {/* Sidebar header */}
          <div className="shrink-0">
            {/* Tab switcher — action icons inline on the right */}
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
                  Notas
                </button>
                <button
                  onClick={() => onTabChange?.('recursos')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[14px] font-semibold transition-all duration-150",
                    activeTab === 'recursos'
                      ? "bg-foreground/[0.07] text-foreground"
                      : "text-foreground/40 hover:text-foreground/65 hover:bg-foreground/[0.04]"
                  )}
                >
                  <Folder className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                  Recursos
                </button>
              </div>
              {activeTab === 'notas' && !isReadMode && (
                <div className="flex items-center gap-0.5 pr-1">
                  {onGenerateWithAi && (
                    <button
                      onClick={onGenerateWithAi}
                      className="h-6 w-6 flex items-center justify-center rounded text-primary/50 hover:text-primary hover:bg-primary/[0.08] transition-colors"
                      title="Gerar nota com IA"
                    >
                      <WandSparkles className="h-3.5 w-3.5" />
                    </button>
                  )}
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

                {/* Pinned notes (no section header — pin icon on item is enough) */}
                {pinnedNotes.map(n => (
                  <NoteItem
                    key={n.id}
                    note={n}
                    isSelected={selectedId === n.id}
                    onSelect={() => onNoteSelect(n.id)}
                    onTogglePin={e => onTogglePin(n.id, e)}
                    onDelete={e => onDeleteNote(n.id, e)}
                    onRename={() => onRenameNote(n.id, n.title)}
                    isReadMode={isReadMode}
                  />
                ))}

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

                {/* Root notes — drop zone */}
                <div
                  onDragOver={e => {
                    if (e.dataTransfer.types.includes('application/note-id')) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                    }
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    const noteId = e.dataTransfer.getData('application/note-id');
                    const sourceFolderId = e.dataTransfer.getData('application/note-folder');
                    if (noteId && sourceFolderId && onMoveNote) onMoveNote(noteId, null);
                  }}
                >
                  {rootNotes.map(n => (
                    <NoteItem
                      key={n.id}
                      note={n}
                      isSelected={selectedId === n.id}
                      onSelect={() => onNoteSelect(n.id)}
                      onTogglePin={e => onTogglePin(n.id, e)}
                      onDelete={e => onDeleteNote(n.id, e)}
                      onRename={() => onRenameNote(n.id, n.title)}
                      isReadMode={isReadMode}
                    />
                  ))}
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

          {/* Tab bar — always visible when there are open tabs */}
          <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card">
            {/* Scrollable tab list */}
            <div className="flex items-stretch flex-1 overflow-x-auto min-w-0 notes-tabbar bg-card">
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
                      "group flex items-center gap-1.5 px-3 border-r border-border/40 cursor-pointer shrink-0 max-w-[200px] min-w-0 relative",
                      "text-[14px] font-semibold transition-colors duration-100 select-none",
                      isActive
                        ? "bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--color-active-indicator)]"
                        : "bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <span className="truncate flex-1 min-w-0">{note.title || 'Sem título'}</span>
                    <button
                      onClick={(e) => closeTab(tabId, e)}
                      className={cn(
                        "shrink-0 rounded p-0.5 transition-all",
                        isActive ? "opacity-50 hover:opacity-100" : "opacity-0 group-hover:opacity-100",
                        "hover:bg-foreground/10 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Clear separator + action buttons */}
            <div className="flex items-center gap-0.5 px-2 border-l border-border shrink-0 bg-card">
              {/* DEV: import HTML — saves to current note */}
              <Button
                onClick={() => setDevHtmlInputting(true)}
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-primary/70 hover:text-primary hover:bg-primary/10 shrink-0 text-[12px] font-mono rounded border border-primary/30"
                title="[DEV] Importar HTML"
              >
                &lt;/&gt; HTML
              </Button>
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
          </div>

          {selectedNote ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-muted/30">
              {/* HTML note: render in iframe, no toolbar or TOC */}
              {selectedNote.content_type === 'html' ? (
                <HtmlNoteViewer
                  html={(selectedNote.content as { html?: string } | null)?.html ?? ''}
                  noteId={selectedNote.id}
                  onUpdateHtml={(id, newHtml) => onUpdateNoteContent(id, { html: newHtml } as any)}
                />
              ) : (
              <>
              {/* Toolbar host — outside scroll so content scrolls cleanly behind it */}
              <div ref={setToolbarEl} className="shrink-0 bg-card border-b border-border/40" />

              {/* Editor + TOC row */}
              <div className="flex-1 min-h-0 flex overflow-hidden">
                {/* Scrollable canvas */}
                <div className="flex-1 overflow-y-auto modern-editor-content px-[7.5%] py-6">
                  {/* Craft-style paper card */}
                  <div className="w-full bg-white dark:bg-card rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.06),0_6px_24px_rgba(0,0,0,0.08)] min-h-full pb-20 overflow-hidden">
                    <SimpleEditor
                      key={selectedNote.id}
                      content={selectedNote.content}
                      onChange={(content) => onUpdateNoteContent(selectedNote.id, content)}
                      readOnly={editorReadMode}
                      onHeadingsChange={setHeadings}
                      toolbarPortalTarget={toolbarEl}
                    />
                  </div>
                </div>

                {/* Table of Contents */}
                {headings.length > 0 && (
                  <div className={cn(
                    "shrink-0 border-l border-border/40 notes-toc bg-card flex flex-col overflow-hidden",
                    "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    tocCollapsed ? "w-8" : "w-52"
                  )}>
                    {/* Header */}
                    <div className="shrink-0 px-2 py-3 border-b border-border/30 flex items-center gap-2 min-w-[2rem]">
                      <button
                        onClick={() => setTocCollapsed(!tocCollapsed)}
                        className="shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-secondary transition-colors text-muted-foreground/40 hover:text-foreground/70"
                        title={tocCollapsed ? "Mostrar índice" : "Esconder índice"}
                      >
                        {tocCollapsed
                          ? <ChevronLeft className="h-3.5 w-3.5" />
                          : <ChevronRight className="h-3.5 w-3.5" />}
                      </button>
                      <p className={cn(
                        "text-[12px] font-semibold uppercase tracking-widest text-muted-foreground/50 flex-1 text-right whitespace-nowrap transition-opacity duration-200",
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
                      {headings.map((h) => {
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
                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                              h.level === 1 && "text-[1rem]",
                              h.level === 2 && "text-[0.9375rem]",
                              h.level === 3 && "text-[0.875rem] opacity-80"
                            )}
                            style={{ paddingLeft: `${(h.level - 1) * 10 + 8}px` }}
                          >
                            <span className="truncate block">{h.text}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                )}
              </div>
              </>
            )}
            </div>
          ) : (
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
                    <p className="text-muted-foreground mb-1 text-sm">O teu espaço de apontamentos</p>
                    <h2 className="text-2xl font-semibold text-foreground mb-3">Notas</h2>
                    <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-5">
                      Cria notas com texto formatado, blocos de código, equações matemáticas e muito mais.
                      Usa a IA integrada para resumir conteúdos, criar quizzes e gerar exercícios.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-5">
                      {['Texto rico & cabeçalhos', 'Código & equações', 'IA integrada', 'Organização em pastas'].map(feat => (
                        <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                          <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                          {feat}
                        </span>
                      ))}
                    </div>
                    {!isReadMode && (
                      <Button size="sm" onClick={() => onCreateNote()} className="h-10 px-5 text-[0.9375rem]">
                        <Plus className="h-4 w-4 mr-1.5" />
                        Nova nota
                      </Button>
                    )}
                  </div>
                </section>

                {/* AI Note Generation card */}
                <section className="mt-3 relative rounded-2xl overflow-hidden border border-border/40">
                  <div className="absolute inset-0">
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `
                          radial-gradient(ellipse 120% 120% at 90% -10%, hsl(var(--primary) / 0.18), transparent 55%),
                          linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
                        `
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-card/95 via-card/70 to-transparent" />
                  </div>
                  <div className="relative px-8 py-6">
                    <p className="text-muted-foreground mb-1 text-sm">Geração automática a partir de documentos</p>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Notas com IA</h3>
                    <p className="text-muted-foreground max-w-xl text-sm leading-relaxed mb-4">
                      Carrega os teus slides ou PDFs e a IA cria notas de estudo estruturadas automaticamente —
                      com índice, callouts de definições, exemplos detalhados e uma secção
                      "Pontos para Exame". Escolhe entre modo <strong className="text-foreground/80 font-medium">Completo</strong> (100% do conteúdo, multi-pass),{' '}
                      <strong className="text-foreground/80 font-medium">Detalhado</strong> ou{' '}
                      <strong className="text-foreground/80 font-medium">Resumido</strong>.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-5">
                      {[
                        'PDF → nota em segundos',
                        'Completo · Detalhado · Resumido',
                        'Gemini, OpenAI ou Claude',
                        'Sidebar + índice automático',
                        'Pontos para Exame',
                      ].map(feat => (
                        <span key={feat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-foreground/[0.06] text-foreground/60 text-xs">
                          <span className="w-1 h-1 rounded-full bg-primary/60 shrink-0" />
                          {feat}
                        </span>
                      ))}
                    </div>
                    {!isReadMode && onGenerateWithAi && (
                      <Button size="sm" onClick={onGenerateWithAi} className="h-10 px-5 text-[0.9375rem]">
                        <Sparkles className="h-4 w-4 mr-1.5" />
                        Gerar nota com IA
                      </Button>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </Panel>

      {/* AI Dialogs */}
      {selectedNote && (
        <>
          <SummaryGenerator
            open={showSummary}
            onOpenChange={setShowSummary}
            noteId={selectedNote.id}
            noteContent={getNoteContentString()}
          />

          <QuizGenerator
            open={showQuizGenerator}
            onOpenChange={setShowQuizGenerator}
            noteId={selectedNote.id}
            subjectId={subjectId}
            noteContent={getNoteContentString()}
            onQuizGenerated={(quizId) => {
              setActiveQuizId(quizId);
              setShowQuizPlayer(true);
            }}
          />

          {activeQuizId && (
            <QuizPlayer
              open={showQuizPlayer}
              onOpenChange={setShowQuizPlayer}
              quizId={activeQuizId}
            />
          )}

          <ExerciseGenerator
            open={showExercises}
            onOpenChange={setShowExercises}
            subjectId={subjectId || ''}
            noteContent={getNoteContentString()}
          />
        </>
      )}
    </PanelGroup>

    {/* AI Panel - animated drawer outside PanelGroup for smooth slide-in */}
    {selectedNote && (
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
            noteId={selectedNote.id}
            subjectId={subjectId}
            noteContent={getNoteContentString()}
            onOpenSummary={() => setShowSummary(true)}
            onOpenQuiz={() => setShowQuizGenerator(true)}
            onOpenExercises={() => setShowExercises(true)}
          />
        </div>
      </div>
    )}
    </div>

    {/* DEV: modal para colar HTML e substituir o editor */}
    <Dialog open={devHtmlInputting} onOpenChange={open => { if (!open) { setDevHtmlInputting(false); setDevHtmlDraft(''); } }}>
      <DialogContent className="w-[600px] max-w-[95vw] flex flex-col max-h-[80vh] p-0 gap-0">
        <DialogHeader className="px-5 py-4 border-b border-border/60 shrink-0">
          <DialogTitle className="text-sm font-semibold">Importar HTML</DialogTitle>
        </DialogHeader>
        <textarea
          autoFocus
          className="flex-1 resize-none text-[0.875rem] p-5 outline-none bg-muted/30 min-h-[320px] leading-relaxed text-foreground/90 font-mono"
          placeholder="Cola o HTML aqui..."
          value={devHtmlDraft}
          onChange={e => setDevHtmlDraft(e.target.value)}
        />
        <DialogFooter className="px-5 py-3 border-t border-border/60 shrink-0">
          <Button size="sm" variant="ghost" onClick={() => { setDevHtmlInputting(false); setDevHtmlDraft(''); }}>
            Cancelar
          </Button>
          <Button
            size="sm"
            disabled={!devHtmlDraft.trim() || !selectedNote}
            onClick={() => {
              if (selectedNote && onImportHtml) {
                onImportHtml(selectedNote.id, devHtmlDraft);
              }
              setDevHtmlInputting(false);
              setDevHtmlDraft('');
            }}
          >
            Guardar na nota
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
