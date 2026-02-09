import React from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Plus, FolderPlus, FileText, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BlockNoteEditor } from '@/components/editor/BlockNoteEditor';
import { NoteItem } from './NoteItem';
import { FolderItem } from './FolderItem';
import type { Json } from '@/integrations/supabase/types';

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
  folderTree: any[];
  expandedFolders: Set<string>;
  toggleFolder: (id: string) => void;
  isReadMode: boolean;
  isLoading: boolean;
  getFolderIcon: (iconId: string) => React.ComponentType<any>;
  getFolderColor: (colorId: string) => string;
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
  folderTree,
  expandedFolders,
  toggleFolder,
  isReadMode,
  isLoading,
  getFolderIcon,
  getFolderColor,
}: NotesTabProps) {
  const filteredNotes = notes.filter(n =>
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned && !n.folder_id);
  const rootNotes = filteredNotes.filter(n => !n.isPinned && !n.folder_id);

  return (
    <PanelGroup direction="horizontal" className="flex-1">
      {/* Notes Sidebar */}
      <Panel
        defaultSize={18}
        minSize={18}
        maxSize={35}
        className="bg-card border-r border-border overflow-hidden"
      >
        <div className="h-full flex flex-col min-w-0">
          {/* Search */}
          <div className="h-[52px] px-3 flex items-center gap-2 border-b border-border shrink-0 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar..."
                className="pl-8 h-9"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          {/* Notes tree */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 min-w-0">
            {isLoading && (
              <p className="text-xs text-muted-foreground px-2 py-4">A carregar...</p>
            )}

            {/* Empty state */}
            {!isLoading && folderTree.length === 0 && notes.length === 0 && (
              <div className="flex flex-col items-center justify-center py-6 px-2 text-center animate-fade-in">
                <FolderPlus className="h-10 w-10 text-muted-foreground/30 mb-2 animate-bounce-in shrink-0" />
                <p className="text-sm font-medium text-muted-foreground mb-1 truncate w-full">
                  Ainda não tens notas
                </p>
                <p className="text-xs text-muted-foreground/70 mb-3 line-clamp-2">
                  Cria uma pasta ou nota para começar
                </p>
                <div className="flex flex-col gap-2 w-full min-w-0">
                  <Button size="sm" variant="outline" onClick={() => onCreateNote()} className="w-full truncate">
                    <Plus className="h-3 w-3 mr-1.5 shrink-0" />
                    <span className="truncate">Criar primeira nota</span>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={onSeedDemoData} className="w-full text-xs truncate">
                    <Sparkles className="h-3 w-3 mr-1.5 shrink-0" />
                    <span className="truncate">Dados de exemplo</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Pinned */}
            {pinnedNotes.length > 0 && (
              <div className="mb-2">
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Fixadas</div>
                {pinnedNotes.map(n => (
                  <NoteItem
                    key={n.id}
                    note={n}
                    isSelected={selectedId === n.id}
                    onSelect={() => onNoteSelect(n.id)}
                    onTogglePin={(e) => onTogglePin(n.id, e)}
                    onDelete={(e) => onDeleteNote(n.id, e)}
                    onRename={() => onRenameNote(n.id, n.title)}
                    isReadMode={isReadMode}
                  />
                ))}
              </div>
            )}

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
              />
            ))}

            {/* Root notes */}
            {rootNotes.length > 0 && (
              <div className="mt-2">
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Notas</div>
                {rootNotes.map(n => (
                  <NoteItem
                    key={n.id}
                    note={n}
                    isSelected={selectedId === n.id}
                    onSelect={() => onNoteSelect(n.id)}
                    onTogglePin={(e) => onTogglePin(n.id, e)}
                    onDelete={(e) => onDeleteNote(n.id, e)}
                    onRename={() => onRenameNote(n.id, n.title)}
                    isReadMode={isReadMode}
                  />
                ))}
              </div>
            )}

            {/* New folder button */}
            {!isReadMode && (
              <button
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[15px] text-muted-foreground hover:bg-secondary/50 transition-all duration-200 mt-2 active:scale-[0.98] whitespace-nowrap overflow-hidden"
                onClick={() => onCreateFolder(null)}
              >
                <FolderPlus className="h-4 w-4 shrink-0" />
                <span className="truncate">Nova pasta</span>
              </button>
            )}
          </div>
        </div>
      </Panel>

      <PanelResizeHandle className="w-0.5 bg-transparent hover:bg-primary/40 hover:w-1 transition-all cursor-col-resize" />

      {/* Editor */}
      <Panel className="bg-card">
        <div className="h-full flex flex-col min-h-0">
          {selectedNote ? (
            <>
              <div className="h-[52px] flex items-center shrink-0 bg-card border-b border-border" style={{ paddingLeft: '64px', paddingRight: '48px' }}>
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => !isReadMode && onUpdateNoteTitle(selectedNote.id, e.target.value)}
                  className="w-full text-lg font-semibold border-0 outline-none bg-transparent"
                  placeholder="Título da nota"
                  readOnly={isReadMode}
                />
              </div>
              <div className="flex-1 overflow-y-auto min-h-0">
                <BlockNoteEditor
                  key={selectedNote.id}
                  initialContent={selectedNote.content}
                  onChange={(content) => onUpdateNoteContent(selectedNote.id, content)}
                  editable={!isReadMode}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground animate-fade-in">
              <div className="text-center">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-20 animate-pulse-soft" />
                <p>Seleciona uma nota para editar</p>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </PanelGroup>
  );
}
