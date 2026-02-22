import React, { useState } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Plus, FolderPlus, FileText, Search, Sparkles, Eye, Pencil, ChevronLeft, Bot, PanelRightClose } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BlockNoteEditor } from '@/components/editor/BlockNoteEditor';
import type { HeadingItem } from '@/components/editor/BlockNoteEditor';
import { NoteItem } from './NoteItem';
import { FolderItem } from './FolderItem';
import { AIPanel, SummaryGenerator, QuizGenerator, QuizPlayer, ExerciseGenerator } from '@/components/ai';
import { cn } from '@/lib/utils';
import type { Json } from '@/integrations/supabase/types';
import './modern-notes.css';

interface LocalNote {
  id: string;
  title: string;
  content: Json;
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
  onDeleteNote: (id: string, e: React.MouseEvent) => void;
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
  folderTree,
  expandedFolders,
  toggleFolder,
  isReadMode,
  isLoading,
  getFolderIcon,
  getFolderColor,
  subjectId,
}: NotesTabProps) {
  const [editorReadMode, setEditorReadMode] = useState(isReadMode);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);

  // AI Panel state (collapsed by default)
  const [aiPanelCollapsed, setAiPanelCollapsed] = useState(true);

  const scrollToHeading = (blockId: string) => {
    const el = document.querySelector(`[data-id="${blockId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

      // Extract text from BlockNote JSON structure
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

  const filteredNotes = notes.filter(n =>
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned && !n.folder_id);
  const rootNotes = filteredNotes.filter(n => !n.isPinned && !n.folder_id);

  return (
    <div className="flex h-full overflow-hidden">
    <PanelGroup direction="horizontal" className="flex-1 min-w-0">
      {/* Notes Sidebar */}
      <Panel
        defaultSize={17}
        minSize={13}
        maxSize={30}
        className="notion-sidebar border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col">
          {/* Sidebar header */}
          <div className="flex items-center gap-1 px-2 h-[40px] shrink-0 border-b border-border/30">
            {/* Search */}
            <div className="relative flex-1 min-w-0 modern-search-wrapper">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-foreground/25 pointer-events-none" />
              <Input
                placeholder="Filtrar..."
                className="pl-6 h-7 text-[13px] border-0 bg-transparent focus:bg-foreground/[0.04] focus:ring-0 rounded-[3px] placeholder:text-foreground/25 transition-colors duration-100"
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
              />
            </div>

            {/* New item dropdown */}
            {!isReadMode && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="notion-action-btn w-5 h-5 shrink-0"
                    title="Novo"
                  >
                    <Plus className="h-3 w-3" />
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
            )}
          </div>

          {/* Notes tree */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden py-1 px-1.5 notion-sidebar-list">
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
                  <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
                    <FileText className="h-7 w-7 text-foreground/15 mb-2" />
                    <p className="text-[12.5px] text-foreground/35 mb-3">Nenhuma nota ainda</p>
                    {!isReadMode && (
                      <div className="flex flex-col gap-0.5 w-full">
                        <button
                          onClick={() => onCreateNote()}
                          className="notion-item justify-center text-foreground/45 hover:text-foreground"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          <span className="text-[12.5px]">Nova nota</span>
                        </button>
                        <button
                          onClick={onSeedDemoData}
                          className="notion-item justify-center text-foreground/30 hover:text-foreground/50"
                        >
                          <Sparkles className="h-3 w-3 mr-1" />
                          <span className="text-[12px]">Dados de exemplo</span>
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

                {/* Add note / folder at bottom */}
                {!isReadMode && (notes.length > 0 || folderTree.length > 0) && (
                  <div className="mt-1 pt-1 border-t border-foreground/[0.05]">
                    <button
                      onClick={() => onCreateNote()}
                      className="notion-item text-foreground/35 hover:text-foreground/65 w-full"
                    >
                      <Plus className="notion-chevron-placeholder shrink-0 text-foreground/25" style={{ width: 16, height: 16 }} />
                      <span className="text-[12.5px]">Nova nota</span>
                    </button>
                    <button
                      onClick={() => onCreateFolder(null)}
                      className="notion-item text-foreground/35 hover:text-foreground/65 w-full"
                    >
                      <FolderPlus className="notion-chevron-placeholder shrink-0 text-foreground/25" style={{ width: 16, height: 16 }} />
                      <span className="text-[12.5px]">Nova pasta</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Panel>

      <PanelResizeHandle className="modern-resize-handle w-px cursor-col-resize relative" />

      {/* Editor */}
      <Panel className="modern-editor-panel">
        <div className="h-full flex flex-col min-h-0">
          {selectedNote ? (
            <>
              {/* Editor Header — minimal, like Notion's top bar */}
              <div className="modern-editor-header h-[44px] flex items-center gap-2 shrink-0 px-4">
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => !editorReadMode && onUpdateNoteTitle(selectedNote.id, e.target.value)}
                  className={cn(
                    "flex-1 text-[15px] font-semibold border-0 outline-none bg-transparent min-w-0",
                    "text-foreground placeholder:text-foreground/25",
                    "focus:outline-none",
                    editorReadMode && "cursor-default"
                  )}
                  placeholder="Sem título"
                  readOnly={editorReadMode}
                />

                <Button
                  onClick={() => setAiPanelCollapsed(!aiPanelCollapsed)}
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2.5 text-muted-foreground hover:text-foreground hover:bg-secondary/70 shrink-0 text-xs rounded-md"
                  title={aiPanelCollapsed ? "Assistente IA" : "Fechar IA"}
                >
                  {aiPanelCollapsed ? (
                    <><Bot className="h-3.5 w-3.5 mr-1" />IA</>
                  ) : (
                    <><PanelRightClose className="h-3.5 w-3.5 mr-1" />IA</>
                  )}
                </Button>

                <Button
                  onClick={() => setEditorReadMode(!editorReadMode)}
                  variant="ghost"
                  size="sm"
                  className="modern-mode-toggle h-7 px-2.5 text-muted-foreground hover:text-foreground hover:bg-secondary/70 shrink-0 text-xs rounded-md"
                >
                  {editorReadMode ? (
                    <><Pencil className="h-3 w-3 mr-1" />Editar</>
                  ) : (
                    <><Eye className="h-3 w-3 mr-1" />Preview</>
                  )}
                </Button>
              </div>
              {/* Editor Content + TOC */}
              <div className="flex-1 min-h-0 flex overflow-hidden">
                <div className="flex-1 overflow-y-auto modern-editor-content">
                  <BlockNoteEditor
                    key={selectedNote.id}
                    initialContent={selectedNote.content}
                    onChange={(content) => onUpdateNoteContent(selectedNote.id, content)}
                    editable={!editorReadMode}
                    onHeadingsChange={setHeadings}
                  />
                </div>

                {/* Table of Contents — always visible when there are headings */}
                {headings.length > 0 && (
                  <div className="w-52 shrink-0 border-l border-border/40 overflow-y-auto notes-toc">
                    <div className="px-4 py-3 border-b border-border/30">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                        Índice
                      </p>
                    </div>
                    <nav className="p-3 space-y-0.5">
                      {headings.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => scrollToHeading(h.id)}
                          title={h.text}
                          className={cn(
                            "w-full text-left rounded-md py-1 px-2 transition-colors duration-100",
                            "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                            h.level === 1 && "text-[12px] font-medium",
                            h.level === 2 && "text-[11px]",
                            h.level === 3 && "text-[11px] opacity-75"
                          )}
                          style={{ paddingLeft: `${(h.level - 1) * 10 + 8}px` }}
                        >
                          <span className="truncate block">{h.text}</span>
                        </button>
                      ))}
                    </nav>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center modern-empty-editor">
              <div className="text-center modern-empty-editor-content">
                <FileText className="h-9 w-9 text-foreground/12 mx-auto mb-3" />
                <p className="text-[14px] font-medium text-foreground/30">Seleciona uma nota</p>
                <p className="text-[13px] text-foreground/20 mt-1">ou cria uma nova</p>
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
  );
}
