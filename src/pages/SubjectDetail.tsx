import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Plus, ArrowLeft, Folder, FolderPlus, Eye, Pencil, Upload, Loader2, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { cn, getCssColorAsHex } from '@/lib/utils';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';
import { toast } from 'sonner';
import { MultiFileUpload } from '@/components/upload/MultiFileUpload';
import { NotesTab } from '@/components/subjects/NotesTab';
import { ResourcesTab } from '@/components/subjects/ResourcesTab';
import { GradesTab, type GradesTabRef } from '@/components/subjects/GradesTab';
import type { ResourceFile, ResourceFolder } from '@/components/subjects/ResourceFolderItem';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { ColorPicker } from '@/components/ui/color-picker';

// Folder icons and colors
const FOLDER_ICONS = [
  { id: 'folder', icon: Folder, label: 'Pasta' },
  { id: 'book', icon: BookOpen, label: 'Livro' },
  { id: 'briefcase', icon: Briefcase, label: 'Pasta de trabalho' },
  { id: 'code', icon: Code, label: 'Código' },
  { id: 'graduation', icon: GraduationCap, label: 'Educação' },
  { id: 'file', icon: FileQuestion, label: 'Ficheiros' },
  { id: 'lightbulb', icon: Lightbulb, label: 'Ideias' },
  { id: 'star', icon: Star, label: 'Favoritos' },
];

const FOLDER_COLORS = [
  { id: 'default', color: 'text-muted-foreground', label: 'Padrão' },
  { id: 'blue', color: 'text-blue-500', label: 'Azul' },
  { id: 'green', color: 'text-green-500', label: 'Verde' },
  { id: 'yellow', color: 'text-yellow-500', label: 'Amarelo' },
  { id: 'red', color: 'text-red-500', label: 'Vermelho' },
  { id: 'purple', color: 'text-purple-500', label: 'Roxo' },
  { id: 'pink', color: 'text-pink-500', label: 'Rosa' },
  { id: 'orange', color: 'text-orange-500', label: 'Laranja' },
];

type LocalNote = {
  id: string;
  title: string;
  content: Json;
  isPinned?: boolean;
  folder_id?: string;
};

export default function SubjectDetail() {
  const navigate = useNavigate();
  const { id: subjectId } = useParams<{ id: string }>();
  const defaultFolderColor = getCssColorAsHex('--primary');
  const { data: subject, isLoading: subjectLoading } = useSubject(subjectId || '');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    return saved ? parseInt(saved, 10) : SIDEBAR_DEFAULT_WIDTH;
  });

  // Notes state
  const { data: remoteNotes = [], isLoading: notesLoading } = useSubjectNotes(subjectId || '');
  const { data: folderTree = [], isLoading: foldersLoading } = useFolderTree(subjectId || '');
  const createNoteMutation = useCreateNote();
  const updateNoteMutation = useUpdateNote();
  const updateContentMutation = useUpdateNoteContent();
  const deleteNoteMutation = useDeleteNote();
  const togglePinMutation = useTogglePinNote();
  const createFolderMutation = useCreateFolder();
  const deleteFolderMutation = useDeleteFolder();
  const updateFolderMutation = useUpdateFolder();

  const [notes, setNotes] = useState<LocalNote[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReadMode, setIsReadMode] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParentId, setNewFolderParentId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`expandedFolders-${subjectId}`);
    if (saved) {
      try { return new Set(JSON.parse(saved)); } catch { return new Set(); }
    }
    return new Set();
  });
  const [renameNoteId, setRenameNoteId] = useState<string | null>(null);
  const [renameNoteTitle, setRenameNoteTitle] = useState('');
  const [renameFolderId, setRenameFolderId] = useState<string | null>(null);
  const [renameFolderName, setRenameFolderName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<'notas' | 'recursos' | 'avaliacoes'>(() => {
    const saved = localStorage.getItem(`subject-tab-${subjectId}`);
    if (saved === 'recursos' || saved === 'avaliacoes') return saved;
    return 'notas';
  });

  // Grades tab ref
  const gradesTabRef = useRef<GradesTabRef>(null);

  // Confirm dialog
  const { confirm, ConfirmDialog } = useConfirmDialog();

  // Memoize sidebar handlers to prevent AppSidebar re-renders
  const handleSidebarToggle = useCallback(() => {
    setSidebarCollapsed(prev => {
      const newValue = !prev;
      localStorage.setItem("sidebarCollapsed", String(newValue));
      return newValue;
    });
  }, []);

  const handleSidebarWidthChange = useCallback((w: number) => {
    setSidebarWidth(w);
    localStorage.setItem("sidebarWidth", String(w));
  }, []);

  // Resources state
  const [resourceFolders, setResourceFolders] = useState<ResourceFolder[]>(() => {
    const saved = localStorage.getItem(`resources-${subjectId}`);
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });
  const [rootResources, setRootResources] = useState<ResourceFile[]>(() => {
    const saved = localStorage.getItem(`resources-root-${subjectId}`);
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });
  const [selectedResource, setSelectedResource] = useState<ResourceFile | null>(() => {
    const saved = localStorage.getItem(`selectedResource-${subjectId}`);
    if (saved) {
      try { return JSON.parse(saved); } catch { return null; }
    }
    return null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetFolder, setUploadTargetFolder] = useState<string | null>(null);
  const [showMultiUpload, setShowMultiUpload] = useState(false);
  const [showNewResourceFolder, setShowNewResourceFolder] = useState(false);
  const [newResourceFolderName, setNewResourceFolderName] = useState('');
  const [newResourceFolderParentId, setNewResourceFolderParentId] = useState<string | null>(null);
  const [newResourceFolderIcon, setNewResourceFolderIcon] = useState('folder');
  const [newResourceFolderColor, setNewResourceFolderColor] = useState(defaultFolderColor);

  // Persist states
  useEffect(() => {
    localStorage.setItem(`subject-tab-${subjectId}`, activeTab);
  }, [activeTab, subjectId]);

  useEffect(() => {
    localStorage.setItem(`resources-${subjectId}`, JSON.stringify(resourceFolders));
  }, [resourceFolders, subjectId]);

  useEffect(() => {
    if (selectedResource) {
      localStorage.setItem(`selectedResource-${subjectId}`, JSON.stringify(selectedResource));
    } else {
      localStorage.removeItem(`selectedResource-${subjectId}`);
    }
  }, [selectedResource, subjectId]);

  useEffect(() => {
    localStorage.setItem(`resources-root-${subjectId}`, JSON.stringify(rootResources));
  }, [rootResources, subjectId]);

  useEffect(() => {
    if (!remoteNotes || remoteNotes.length === 0) return;
    const mapped: LocalNote[] = remoteNotes.map(n => ({
      id: n.id,
      title: n.title,
      content: n.content,
      isPinned: n.is_favorite ?? false,
      folder_id: n.folder_id || undefined,
    }));
    setNotes(mapped);
    if (!selectedId && mapped.length > 0) setSelectedId(mapped[0].id);
  }, [remoteNotes]);

  const selectedNote = useMemo(() => {
    return notes.find(n => n.id === selectedId) || null;
  }, [notes, selectedId]);

  // Note handlers
  const createNote = async (folderId?: string) => {
    if (!subjectId) {
      toast.error('A cadeira ainda não foi carregada.');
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
    if (!subjectId || !newFolderName.trim()) {
      toast.error(!subjectId ? 'A cadeira ainda não foi carregada.' : 'Por favor, insere um nome para a pasta.');
      return;
    }
    try {
      toast.loading('A criar pasta...', { id: 'create-folder' });
      await createFolderMutation.mutateAsync({
        subject_id: subjectId,
        name: newFolderName,
        parent_id: newFolderParentId,
      });
      setNewFolderName('');
      setNewFolderParentId(null);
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

  const updateNoteContent = useCallback((id: string, content: Json) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, content } : n));
    setIsSaving(true);
    updateContentMutation.mutate(
      { id, content },
      {
        onSuccess: () => setIsSaving(false),
        onError: (error) => {
          console.error('Erro ao guardar nota:', error);
          toast.error('Erro ao guardar nota');
          setIsSaving(false);
        },
      }
    );
  }, [updateContentMutation]);

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
    togglePinMutation.mutate(id);
  };

  const deleteNote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: 'Eliminar nota',
      description: 'Tens a certeza que queres eliminar esta nota? Esta ação não pode ser revertida.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;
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
    const confirmed = await confirm({
      title: 'Eliminar pasta',
      description: 'Tens a certeza que queres eliminar esta pasta e todo o seu conteúdo? Esta ação não pode ser revertida.',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!confirmed) return;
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
    } else {
      toast.error('Erro ao criar dados de exemplo', { id: 'seed' });
    }
  };

  // Resource handlers
  const deleteResourceFolder = (folderId: string) => {
    const removeFolder = (folders: ResourceFolder[]): ResourceFolder[] => {
      return folders
        .filter(f => f.id !== folderId)
        .map(f => ({ ...f, subfolders: removeFolder(f.subfolders) }));
    };
    setResourceFolders(removeFolder(resourceFolders));
    if (selectedResource) {
      const isInFolder = (folders: ResourceFolder[]): boolean => {
        return folders.some(f =>
          f.id === folderId && f.files.some(file => file.url === selectedResource?.url) ||
          isInFolder(f.subfolders)
        );
      };
      if (isInFolder(resourceFolders)) setSelectedResource(null);
    }
    toast.success('Pasta eliminada');
  };

  const deleteResourceFile = (fileId: string, parentFolderId: string | null) => {
    if (parentFolderId) {
      const removeFile = (folders: ResourceFolder[]): ResourceFolder[] => {
        return folders.map(f => {
          if (f.id === parentFolderId) {
            return { ...f, files: f.files.filter(file => file.id !== fileId) };
          }
          return { ...f, subfolders: removeFile(f.subfolders) };
        });
      };
      setResourceFolders(removeFile(resourceFolders));
    } else {
      setRootResources(rootResources.filter(f => f.id !== fileId));
    }
    toast.success('Ficheiro eliminado');
  };

  const createResourceFolder = () => {
    if (!newResourceFolderName.trim()) {
      toast.error('Por favor, insere um nome para a pasta.');
      return;
    }
    const newFolder: ResourceFolder = {
      id: Date.now().toString(),
      name: newResourceFolderName,
      icon: newResourceFolderIcon,
      color: newResourceFolderColor,
      parentId: newResourceFolderParentId,
      files: [],
      subfolders: [],
    };
    if (newResourceFolderParentId) {
      const addToParent = (folders: ResourceFolder[]): ResourceFolder[] => {
        return folders.map(f => {
          if (f.id === newResourceFolderParentId) {
            return { ...f, subfolders: [...f.subfolders, newFolder] };
          }
          return { ...f, subfolders: addToParent(f.subfolders) };
        });
      };
      setResourceFolders(addToParent(resourceFolders));
    } else {
      setResourceFolders([...resourceFolders, newFolder]);
    }
    setNewResourceFolderName('');
    setNewResourceFolderParentId(null);
    setNewResourceFolderIcon('folder');
    setNewResourceFolderColor(defaultFolderColor);
    setShowNewResourceFolder(false);
    toast.success('Pasta criada!');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !subjectId) return;
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${subjectId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('resources').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('resources').getPublicUrl(fileName);
      const newFile: ResourceFile = {
        id: Date.now().toString(),
        name: file.name,
        url: publicUrl,
        type: fileExt || 'file',
      };
      if (uploadTargetFolder) {
        const addToFolder = (folders: ResourceFolder[]): ResourceFolder[] => {
          return folders.map(f => {
            if (f.id === uploadTargetFolder) {
              return { ...f, files: [...f.files, newFile] };
            }
            return { ...f, subfolders: addToFolder(f.subfolders) };
          });
        };
        setResourceFolders(addToFolder(resourceFolders));
      } else {
        setRootResources([...rootResources, newFile]);
      }
      toast.success('Ficheiro carregado!');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Erro ao carregar ficheiro');
    } finally {
      setUploadTargetFolder(null);
      e.target.value = '';
    }
  };

  const getFolderIcon = (iconId: string) => {
    const found = FOLDER_ICONS.find(i => i.id === iconId);
    return found ? found.icon : Folder;
  };

  const getFolderColor = (colorId: string) => {
    const found = FOLDER_COLORS.find(c => c.id === colorId);
    return found ? found.color : 'text-muted-foreground';
  };

  // Error state
  if (!subjectLoading && !subject && subjectId) {
    return (
      <div className="min-h-screen bg-background flex">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggle={handleSidebarToggle}
          width={sidebarWidth}
          onWidthChange={handleSidebarWidthChange}
        />
        <div
          className="flex-1 flex flex-col items-center justify-center"
          style={{ marginLeft: sidebarCollapsed ? '64px' : `${sidebarWidth}px` }}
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
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={handleSidebarToggle}
        width={sidebarWidth}
        onWidthChange={handleSidebarWidthChange}
      />

      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{ marginLeft: sidebarCollapsed ? '64px' : `${sidebarWidth}px` }}
      >
        <AppHeader />

        {/* Top bar */}
        <div className="h-14 px-6 flex items-center justify-between bg-card shrink-0 border-b border-border">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/cadeiras')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
            </Button>
            <h1 className="text-lg font-semibold text-foreground">
              {subject?.name || 'Cadeira'}
            </h1>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'notas' | 'recursos' | 'avaliacoes')}>
              <TabsList className="h-8">
                <TabsTrigger value="notas" className="text-xs px-3 h-7">Notas</TabsTrigger>
                <TabsTrigger value="recursos" className="text-xs px-3 h-7">Recursos</TabsTrigger>
                <TabsTrigger value="avaliacoes" className="text-xs px-3 h-7">Avaliações</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex items-center gap-3">
            {isSaving && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>A guardar...</span>
              </div>
            )}

            {activeTab === 'notas' && !isReadMode && (
              <Button size="sm" onClick={() => createNote()} disabled={!subjectId}>
                <Plus className="h-4 w-4 mr-2" /> Nova nota
              </Button>
            )}

            {activeTab === 'recursos' && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setUploadTargetFolder(null);
                    setShowMultiUpload(true);
                  }}
                >
                  <Upload className="h-4 w-4 mr-2" /> Carregar
                </Button>
                <Button size="sm" onClick={() => setShowNewResourceFolder(true)}>
                  <FolderPlus className="h-4 w-4 mr-2" /> Nova pasta
                </Button>
              </>
            )}

            {activeTab === 'avaliacoes' && (
              <Button size="sm" onClick={() => gradesTabRef.current?.openNewGrade()}>
                <Plus className="h-4 w-4 mr-2" /> Nova avaliação
              </Button>
            )}

            {activeTab === 'notas' && (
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
                          "pointer-events-none flex h-7 w-7 items-center justify-center rounded-full bg-background shadow-lg ring-0 transition-transform",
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
            )}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex min-h-0 overflow-hidden" key={activeTab}>
          {activeTab === 'notas' && (
            <NotesTab
              notes={notes}
              selectedNote={selectedNote}
              selectedId={selectedId}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNoteSelect={setSelectedId}
              onCreateNote={createNote}
              onTogglePin={togglePin}
              onDeleteNote={deleteNote}
              onRenameNote={startRenameNote}
              onUpdateNoteTitle={updateNoteTitle}
              onUpdateNoteContent={updateNoteContent}
              onCreateFolder={(parentId) => {
                setNewFolderParentId(parentId);
                setShowNewFolder(true);
              }}
              onRenameFolder={startRenameFolder}
              onDeleteFolder={deleteFolder}
              onSeedDemoData={handleSeedDemoData}
              folderTree={folderTree}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              isReadMode={isReadMode}
              isLoading={notesLoading || subjectLoading || foldersLoading}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
            />
          )}

          {activeTab === 'recursos' && (
            <ResourcesTab
              resourceFolders={resourceFolders}
              rootResources={rootResources}
              selectedResource={selectedResource}
              onResourceSelect={setSelectedResource}
              onUpload={(folderId) => {
                setUploadTargetFolder(folderId);
                setShowMultiUpload(true);
              }}
              onCreateFolder={(parentId) => {
                setNewResourceFolderParentId(parentId);
                setShowNewResourceFolder(true);
              }}
              onDeleteFolder={deleteResourceFolder}
              onDeleteFile={deleteResourceFile}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
            />
          )}

          {activeTab === 'avaliacoes' && (
            <GradesTab ref={gradesTabRef} subjectId={subjectId || ''} />
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.ppt,.pptx,.doc,.docx"
        onChange={handleFileUpload}
      />

      {/* New notes folder dialog */}
      <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova pasta {newFolderParentId && '(subpasta)'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Nome da pasta</Label>
              <Input
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Ex: Aulas, Resumos, Projetos"
                onKeyDown={(e) => e.key === 'Enter' && createFolder()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowNewFolder(false)}>Cancelar</Button>
              <Button onClick={createFolder}>Criar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New resource folder dialog */}
      <Dialog open={showNewResourceFolder} onOpenChange={setShowNewResourceFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova pasta de recursos {newResourceFolderParentId && '(subpasta)'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Nome da pasta</Label>
              <Input
                value={newResourceFolderName}
                onChange={(e) => setNewResourceFolderName(e.target.value)}
                placeholder="Ex: Slides, Exercícios, Exames"
                onKeyDown={(e) => e.key === 'Enter' && createResourceFolder()}
              />
            </div>
            <div>
              <Label>Ícone</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {FOLDER_ICONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setNewResourceFolderIcon(item.id)}
                      className={cn(
                        "p-2 rounded-lg border-2 transition-all duration-200 hover:scale-105",
                        newResourceFolderIcon === item.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                      )}
                      title={item.label}
                    >
                      <Icon className="h-4 w-4" style={newResourceFolderColor.startsWith('#') ? { color: newResourceFolderColor } : undefined} />
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <Label>Cor</Label>
              <div className="mt-2">
                <ColorPicker
                  value={newResourceFolderColor.startsWith('#') ? newResourceFolderColor : defaultFolderColor}
                  onChange={(color) => setNewResourceFolderColor(color)}
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowNewResourceFolder(false)}>Cancelar</Button>
              <Button onClick={createResourceFolder}>Criar</Button>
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

      {/* Confirm dialog */}
      <ConfirmDialog />

      {/* Multi-file upload dialog */}
      <Dialog open={showMultiUpload} onOpenChange={setShowMultiUpload}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Carregar ficheiros
              {uploadTargetFolder && (
                <span className="text-muted-foreground font-normal ml-2">
                  (para pasta)
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <MultiFileUpload
            subjectId={subjectId || ''}
            targetFolderId={uploadTargetFolder}
            onClose={() => {
              setShowMultiUpload(false);
              setUploadTargetFolder(null);
            }}
            onUploadComplete={(uploadedFiles) => {
              const newFiles: ResourceFile[] = uploadedFiles.map((f, i) => ({
                id: `${Date.now()}-${i}`,
                name: f.name,
                url: f.url,
                type: f.type,
              }));

              if (uploadTargetFolder) {
                const addToFolder = (folders: ResourceFolder[]): ResourceFolder[] => {
                  return folders.map(folder => {
                    if (folder.id === uploadTargetFolder) {
                      return { ...folder, files: [...folder.files, ...newFiles] };
                    }
                    return { ...folder, subfolders: addToFolder(folder.subfolders) };
                  });
                };
                setResourceFolders(addToFolder(resourceFolders));
              } else {
                setRootResources([...rootResources, ...newFiles]);
              }

              setShowMultiUpload(false);
              setUploadTargetFolder(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
