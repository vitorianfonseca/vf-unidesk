import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { BlockNoteEditor } from '@/components/editor/BlockNoteEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Json } from '@/integrations/supabase/types';
import { Plus, ArrowLeft, Pin, PinOff, Trash2, Folder, FolderPlus, FileText, Search, FolderOpen, Sparkles, ChevronLeft, ChevronRight, Eye, Pencil, MoreHorizontal, Edit, Settings } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject, useUpdateSubject } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { cn } from '@/lib/utils';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';
import { toast } from 'sonner';

export default function SubjectDetail() {
  const navigate = useNavigate();
  const { id: subjectId } = useParams<{ id: string }>();
  const { data: subject, isLoading: subjectLoading } = useSubject(subjectId || '');
  const updateSubjectMutation = useUpdateSubject();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });

  // Edit subject dialog state
  const [showEditSubject, setShowEditSubject] = useState(false);
  const [editSubjectData, setEditSubjectData] = useState({
    professor: '',
    room: '',
  });

  const { data: remoteNotes = [], isLoading: notesLoading } = useSubjectNotes(subjectId || '');
  const { data: folderTree = [], isLoading: foldersLoading } = useFolderTree(subjectId || '');
  const createNoteMutation = useCreateNote();
  const updateNoteMutation = useUpdateNote();
  const updateContentMutation = useUpdateNoteContent();
  const deleteNoteMutation = useDeleteNote();
  const togglePinMutation = useTogglePinNote();
  const createFolderMutation = useCreateFolder();

  type LocalNote = {
    id: string;
    title: string;
    content: Json;
    isPinned?: boolean;
    folder_id?: string;
  };

  const [notes, setNotes] = useState<LocalNote[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesSidebarCollapsed, setNotesSidebarCollapsed] = useState(false);
  const [isReadMode, setIsReadMode] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => {
    // Restore expanded folders from localStorage
    const saved = localStorage.getItem(`expandedFolders-${subjectId}`);
    if (saved) {
      try {
        return new Set(JSON.parse(saved));
      } catch {
        return new Set();
      }
    }
    return new Set();
  });
  const [renameNoteId, setRenameNoteId] = useState<string | null>(null);
  const [renameNoteTitle, setRenameNoteTitle] = useState('');
  const [renameFolderId, setRenameFolderId] = useState<string | null>(null);
  const [renameFolderName, setRenameFolderName] = useState('');

  const deleteFolderMutation = useDeleteFolder();
  const updateFolderMutation = useUpdateFolder();

  useEffect(() => {
    console.log('[SubjectDetail] remoteNotes changed:', remoteNotes?.length || 0, 'notes');
    if (!remoteNotes || remoteNotes.length === 0) return;
    const mapped: LocalNote[] = remoteNotes.map(n => {
      console.log('[SubjectDetail] Mapping note:', n.id, 'content type:', typeof n.content, 'isArray:', Array.isArray(n.content));
      if (Array.isArray(n.content) && n.content.length > 0) {
        console.log('[SubjectDetail] Note content has', n.content.length, 'blocks');
      }
      return {
        id: n.id,
        title: n.title,
        content: n.content,
        isPinned: n.is_favorite ?? false,
        folder_id: n.folder_id || undefined,
      };
    });
    setNotes(mapped);
    if (!selectedId && mapped.length > 0) setSelectedId(mapped[0].id);
  }, [remoteNotes]);

  const selectedNote = useMemo(() => {
    const note = notes.find(n => n.id === selectedId) || null;
    if (note) {
      console.log('[SubjectDetail] Selected note:', note.id, 'content blocks:', Array.isArray(note.content) ? note.content.length : 'not array');
    }
    return note;
  }, [notes, selectedId]);

  const createNote = async (folderId?: string) => {
    console.log('createNote called:', { subjectId, folderId });

    if (!subjectId) {
      toast.error('A cadeira ainda não foi carregada.');
      console.error('subjectId is empty');
      return;
    }

    try {
      toast.loading('A criar nota...', { id: 'create-note' });
      const content = [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }];
      const created = await createNoteMutation.mutateAsync({
        subject_id: subjectId,
        folder_id: folderId || null,
        title: 'Nova nota',
        content: content as Json,
        is_favorite: false,
      });
      setSelectedId(created.id);
      toast.success('Nota criada!', { id: 'create-note' });
    } catch (error) {
      console.error('Erro ao criar nota:', error);
      toast.error('Erro ao criar nota', { id: 'create-note' });
    }
  };

  const createFolder = async () => {
    console.log('createFolder called:', { subjectId, newFolderName });

    if (!subjectId) {
      toast.error('A cadeira ainda não foi carregada.');
      return;
    }

    if (!newFolderName.trim()) {
      toast.error('Por favor, insere um nome para a pasta.');
      return;
    }

    try {
      toast.loading('A criar pasta...', { id: 'create-folder' });
      await createFolderMutation.mutateAsync({
        subject_id: subjectId,
        name: newFolderName,
      });
      setNewFolderName('');
      setShowNewFolder(false);
      toast.success('Pasta criada!', { id: 'create-folder' });
    } catch (error) {
      console.error('Erro ao criar pasta:', error);
      toast.error('Erro ao criar pasta', { id: 'create-folder' });
    }
  };

  const updateNoteTitle = (id: string, title: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, title } : n));
    updateNoteMutation.mutate({ id, updates: { title } });
  };

  const updateNoteContent = (id: string, content: Json) => {
    console.log('[SubjectDetail] updateNoteContent called for note:', id);
    setNotes(prev => prev.map(n => n.id === id ? { ...n, content } : n));
    updateContentMutation.mutate(
      { id, content },
      {
        onSuccess: () => {
          console.log('[SubjectDetail] Note saved successfully:', id);
        },
        onError: (error) => {
          console.error('Erro ao guardar nota:', error);
          toast.error('Erro ao guardar nota');
        },
      }
    );
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
    togglePinMutation.mutate(id);
  };

  const deleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Eliminar esta nota?')) return;
    setNotes(prev => prev.filter(n => n.id !== id));
    deleteNoteMutation.mutate(id);
    if (selectedId === id) {
      const remaining = notes.filter(n => n.id !== id);
      if (remaining.length > 0) setSelectedId(remaining[0].id);
      else setSelectedId('');
    }
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      // Persist to localStorage
      localStorage.setItem(`expandedFolders-${subjectId}`, JSON.stringify([...next]));
      return next;
    });
  };

  const startRenameNote = (noteId: string, currentTitle: string) => {
    setRenameNoteId(noteId);
    setRenameNoteTitle(currentTitle);
  };

  const confirmRenameNote = async () => {
    if (!renameNoteId || !renameNoteTitle.trim()) return;
    try {
      await updateNoteMutation.mutateAsync({ id: renameNoteId, updates: { title: renameNoteTitle.trim() } });
      setNotes(prev => prev.map(n => n.id === renameNoteId ? { ...n, title: renameNoteTitle.trim() } : n));
      toast.success('Nota renomeada');
    } catch {
      toast.error('Erro ao renomear nota');
    }
    setRenameNoteId(null);
    setRenameNoteTitle('');
  };

  const startRenameFolder = (folderId: string, currentName: string) => {
    setRenameFolderId(folderId);
    setRenameFolderName(currentName);
  };

  const confirmRenameFolder = async () => {
    if (!renameFolderId || !renameFolderName.trim()) return;
    try {
      await updateFolderMutation.mutateAsync({ id: renameFolderId, updates: { name: renameFolderName.trim() } });
      toast.success('Pasta renomeada');
    } catch {
      toast.error('Erro ao renomear pasta');
    }
    setRenameFolderId(null);
    setRenameFolderName('');
  };

  const deleteFolder = async (folderId: string) => {
    if (!confirm('Eliminar esta pasta e todo o seu conteúdo?')) return;
    try {
      await deleteFolderMutation.mutateAsync({ id: folderId, subjectId: subjectId || '' });
      toast.success('Pasta eliminada');
    } catch {
      toast.error('Erro ao eliminar pasta');
    }
  };

  const handleSeedDemoData = async () => {
    if (!subjectId) {
      toast.error('Cadeira não carregada');
      return;
    }

    toast.loading('A criar dados de exemplo...', { id: 'seed' });
    const result = await seedDemoDataForSubject(subjectId);

    if (result.success) {
      toast.success('Dados de exemplo criados!', { id: 'seed' });
      // Refresh will happen automatically via query invalidation
    } else {
      toast.error('Erro ao criar dados de exemplo', { id: 'seed' });
    }
  };

  const filteredNotes = notes.filter(n => 
    !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedNotes = filteredNotes.filter(n => n.isPinned && !n.folder_id);
  const rootNotes = filteredNotes.filter(n => !n.isPinned && !n.folder_id);

  // Error state if subject not found
  if (!subjectLoading && !subject && subjectId) {
    return (
      <div className="min-h-screen bg-background flex">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => {
            localStorage.setItem("sidebarCollapsed", String(!sidebarCollapsed));
            setSidebarCollapsed(!sidebarCollapsed);
          }}
        />
        <div
          className="flex-1 flex flex-col items-center justify-center"
          style={{ marginLeft: sidebarCollapsed ? '64px' : '240px' }}
        >
          <div className="text-center max-w-md p-8">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold mb-2">Cadeira não encontrada</h1>
            <p className="text-muted-foreground mb-6">
              A cadeira não foi encontrada na base de dados.
            </p>
            <Button onClick={() => navigate('/cadeiras')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Cadeiras
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* App Sidebar */}
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => {
          localStorage.setItem("sidebarCollapsed", String(!sidebarCollapsed));
          setSidebarCollapsed(!sidebarCollapsed);
        }}
      />

      {/* Main area */}
      <div
        className="flex-1 flex flex-col"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '240px' }}
      >
        {/* App Header */}
        <AppHeader />

        {/* Top bar */}
        <div 
          className="h-14 px-6 flex items-center justify-between bg-white shrink-0 border-b border-border"
        >
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/cadeiras')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
            </Button>
            <h1 className="text-lg font-semibold text-foreground">
              {subject?.name || 'Cadeira'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {!isReadMode && (
              <Button
                size="sm"
                onClick={() => {
                  console.log('Nova nota button clicked, subjectId:', subjectId);
                  createNote();
                }}
                disabled={!subjectId}
                title={!subjectId ? 'A carregar cadeira...' : 'Criar nova nota'}
              >
                <Plus className="h-4 w-4 mr-2" /> Nova nota
              </Button>
            )}
            
            {/* Edit Subject Button */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditSubjectData({
                        professor: subject?.professor || '',
                        room: subject?.room || '',
                      });
                      setShowEditSubject(true);
                    }}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Editar informações</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Mode Toggle */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setIsReadMode(!isReadMode)}
                    className={cn(
                      "relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors",
                      isReadMode ? "bg-primary" : "bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-lg ring-0 transition-transform",
                        isReadMode ? "translate-x-8" : "translate-x-0.5"
                      )}
                    >
                      {isReadMode ? (
                        <Eye className="h-4 w-4 text-foreground" />
                      ) : (
                        <Pencil className="h-4 w-4 text-foreground" />
                      )}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent>{isReadMode ? 'Modo Leitura' : 'Modo Edição'}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex min-h-0 relative">
          {/* Collapsed sidebar indicator */}
          {notesSidebarCollapsed && (
            <div className="w-10 bg-white border-r border-border flex flex-col items-center pt-3 shrink-0">
              <button
                onClick={() => setNotesSidebarCollapsed(false)}
                className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-secondary transition-colors"
                title="Expandir painel de notas"
              >
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          )}

          {/* Notes Sidebar */}
          <div
            className={cn(
              "bg-white flex flex-col shrink-0 border-r border-border transition-all duration-300",
              notesSidebarCollapsed ? "w-0 overflow-hidden" : "w-56"
            )}
          >
            {/* Search - same height as title area */}
            <div className="h-[52px] px-3 flex items-center gap-2 border-b border-border">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar notas..."
                  className="pl-8 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                onClick={() => setNotesSidebarCollapsed(true)}
                className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-secondary transition-colors shrink-0"
                title="Colapsar painel de notas"
              >
                <ChevronLeft className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            {/* Notes tree */}
            <div className="flex-1 overflow-y-auto p-2">
              {(notesLoading || subjectLoading || foldersLoading) && (
                <p className="text-xs text-muted-foreground px-2 py-4">A carregar...</p>
              )}

              {/* Empty state */}
              {!notesLoading && !foldersLoading && !subjectLoading &&
               folderTree.length === 0 && notes.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                  <FolderPlus className="h-12 w-12 text-muted-foreground/30 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Ainda não tens notas
                  </p>
                  <p className="text-xs text-muted-foreground/70 mb-4">
                    Cria uma pasta ou nota para começar
                  </p>
                  <div className="flex flex-col gap-2 w-full">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => createNote()}
                      className="w-full"
                    >
                      <Plus className="h-3 w-3 mr-1.5" />
                      Criar primeira nota
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleSeedDemoData}
                      className="w-full text-xs"
                    >
                      <Sparkles className="h-3 w-3 mr-1.5" />
                      Criar dados de exemplo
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
                      onSelect={() => setSelectedId(n.id)}
                      onTogglePin={(e) => togglePin(n.id, e)}
                      onDelete={(e) => deleteNote(n.id, e)}
                      onRename={() => startRenameNote(n.id, n.title)}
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
                  onNoteSelect={setSelectedId}
                  onTogglePin={togglePin}
                  onDeleteNote={deleteNote}
                  onRenameNote={startRenameNote}
                  onCreateNote={() => createNote(folder.id)}
                  onRenameFolder={() => startRenameFolder(folder.id, folder.name)}
                  onDeleteFolder={() => deleteFolder(folder.id)}
                  isReadMode={isReadMode}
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
                      onSelect={() => setSelectedId(n.id)}
                      onTogglePin={(e) => togglePin(n.id, e)}
                      onDelete={(e) => deleteNote(n.id, e)}
                      onRename={() => startRenameNote(n.id, n.title)}
                      isReadMode={isReadMode}
                    />
                  ))}
                </div>
              )}

              {/* New folder button */}
              {!isReadMode && (
                <button
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground hover:bg-secondary/50 transition-colors mt-2"
                  onClick={() => {
                    console.log('Nova pasta button clicked');
                    setShowNewFolder(true);
                  }}
                >
                  <FolderPlus className="h-4 w-4" />
                  Nova pasta
                </button>
              )}
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 flex flex-col min-h-0 bg-white">
            {selectedNote ? (
              <>
                {/* Title - aligned with editor content */}
                <div className="h-[52px] flex items-center shrink-0 bg-white border-b border-border" style={{ paddingLeft: '64px', paddingRight: '48px' }}>
                  <input
                    type="text"
                    value={selectedNote.title}
                    onChange={(e) => !isReadMode && updateNoteTitle(selectedNote.id, e.target.value)}
                    className="w-full text-2xl font-semibold border-0 outline-none bg-transparent"
                    style={{ fontSize: '1.75rem', fontWeight: 600 }}
                    placeholder="Título da nota"
                    readOnly={isReadMode}
                  />
                </div>
                {/* Editor with full height */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  <BlockNoteEditor
                    key={selectedNote.id}
                    initialContent={selectedNote.content}
                    onChange={(content) => updateNoteContent(selectedNote.id, content)}
                    editable={!isReadMode}
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>Seleciona uma nota para editar</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New folder dialog */}
      <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova pasta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Nome da pasta</Label>
              <Input
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Ex: Aulas, Resumos, Projetos"
                onKeyDown={(e) => e.key === 'Enter' && createFolder()}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowNewFolder(false)}>Cancelar</Button>
              <Button onClick={createFolder}>Criar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename note dialog */}
      <Dialog open={!!renameNoteId} onOpenChange={(open) => !open && setRenameNoteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renomear nota</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Novo nome</Label>
              <Input
                value={renameNoteTitle}
                onChange={(e) => setRenameNoteTitle(e.target.value)}
                placeholder="Nome da nota"
                onKeyDown={(e) => e.key === 'Enter' && confirmRenameNote()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setRenameNoteId(null)}>Cancelar</Button>
              <Button onClick={confirmRenameNote}>Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename folder dialog */}
      <Dialog open={!!renameFolderId} onOpenChange={(open) => !open && setRenameFolderId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renomear pasta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Novo nome</Label>
              <Input
                value={renameFolderName}
                onChange={(e) => setRenameFolderName(e.target.value)}
                placeholder="Nome da pasta"
                onKeyDown={(e) => e.key === 'Enter' && confirmRenameFolder()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setRenameFolderId(null)}>Cancelar</Button>
              <Button onClick={confirmRenameFolder}>Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit subject dialog */}
      <Dialog open={showEditSubject} onOpenChange={setShowEditSubject}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar informações da cadeira</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Professor</Label>
              <Input
                value={editSubjectData.professor}
                onChange={(e) => setEditSubjectData({ ...editSubjectData, professor: e.target.value })}
                placeholder="Nome do professor"
              />
            </div>
            <div>
              <Label>Sala</Label>
              <Input
                value={editSubjectData.room}
                onChange={(e) => setEditSubjectData({ ...editSubjectData, room: e.target.value })}
                placeholder="Ex: B1.01"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowEditSubject(false)}>Cancelar</Button>
              <Button onClick={async () => {
                if (!subjectId) return;
                try {
                  await updateSubjectMutation.mutateAsync({
                    id: subjectId,
                    updates: {
                      professor: editSubjectData.professor || null,
                      room: editSubjectData.room || null,
                    }
                  });
                  toast.success('Informações atualizadas');
                  setShowEditSubject(false);
                } catch {
                  toast.error('Erro ao atualizar informações');
                }
              }}>
                Guardar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NoteItem({
  note,
  isSelected,
  onSelect,
  onTogglePin,
  onDelete,
  onRename,
  isReadMode = false,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  note: any;
  isSelected: boolean;
  onSelect: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: () => void;
  isReadMode?: boolean;
}) {
  return (
    <button
      className={cn(
        'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors group',
        isSelected ? 'bg-secondary text-foreground' : 'hover:bg-secondary/50 text-muted-foreground'
      )}
      onClick={onSelect}
    >
      <FileText className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate text-left">{note.title}</span>
      {!isReadMode && (
        <div className="opacity-0 group-hover:opacity-100">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRename(); }}>
                <Edit className="mr-2 h-3.5 w-3.5" />
                Renomear
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onTogglePin}>
                {note.isPinned ? <PinOff className="mr-2 h-3.5 w-3.5" /> : <Pin className="mr-2 h-3.5 w-3.5" />}
                {note.isPinned ? 'Desafixar' : 'Fixar'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </button>
  );
}

function FolderItem({
  folder,
  expanded,
  onToggle,
  selectedNoteId,
  onNoteSelect,
  onTogglePin,
  onDeleteNote,
  onRenameNote,
  onCreateNote,
  onRenameFolder,
  onDeleteFolder,
  isReadMode = false,
// eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) {
  const notes = folder.notes || [];

  return (
    <div className="mb-1">
      <div
        className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-sm hover:bg-secondary/50 transition-colors group cursor-pointer"
        onClick={onToggle}
      >
        <div className="h-4 w-4 flex items-center justify-center shrink-0">
          {expanded ? <FolderOpen className="h-4 w-4 text-muted-foreground" /> : <Folder className="h-4 w-4 text-muted-foreground" />}
        </div>
        <span className="flex-1 truncate text-left text-muted-foreground">{folder.name}</span>
        {!isReadMode && (
          <div className="opacity-0 group-hover:opacity-100 flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => { e.stopPropagation(); onCreateNote(); }}
            >
              <Plus className="h-3 w-3" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRenameFolder(); }}>
                  <Edit className="mr-2 h-3.5 w-3.5" />
                  Renomear
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeleteFolder(); }} className="text-destructive">
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
      {expanded && notes.length > 0 && (
        <div className="ml-4 mt-0.5">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {notes.map((n: any) => (
            <NoteItem
              key={n.id}
              note={n}
              isSelected={selectedNoteId === n.id}
              onSelect={() => onNoteSelect(n.id)}
              onTogglePin={(e) => onTogglePin(n.id, e)}
              onDelete={(e) => onDeleteNote(n.id, e)}
              onRename={() => onRenameNote(n.id, n.title)}
              isReadMode={isReadMode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
