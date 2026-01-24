import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { BlockNoteEditor } from '@/components/editor/BlockNoteEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Plus, ArrowLeft, Pin, PinOff, Trash2, Folder, FolderPlus, FileText, Search, FolderOpen, Sparkles, ChevronLeft, ChevronRight, Eye, Pencil, MoreHorizontal, Edit, Upload, ZoomIn, ZoomOut, LayoutGrid, X, File, Loader2, Check, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { cn } from '@/lib/utils';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';
import { toast } from 'sonner';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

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

// Resource types
type ResourceFile = {
  id: string;
  name: string;
  url: string;
  type: string;
};

type ResourceFolder = {
  id: string;
  name: string;
  icon: string;
  color: string;
  parentId: string | null;
  files: ResourceFile[];
  subfolders: ResourceFolder[];
};

export default function SubjectDetail() {
  const navigate = useNavigate();
  const { id: subjectId } = useParams<{ id: string }>();
  const { data: subject, isLoading: subjectLoading } = useSubject(subjectId || '');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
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

  // Tab state - persist to localStorage
  const [activeTab, setActiveTab] = useState<'notas' | 'recursos'>(() => {
    const saved = localStorage.getItem(`subject-tab-${subjectId}`);
    return (saved === 'recursos' ? 'recursos' : 'notas');
  });

  // Resources tab state - dynamic folders like notes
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
  const [selectedResource, setSelectedResource] = useState<ResourceFile | null>(null);
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(new Set());
  const [resourceSearchQuery, setResourceSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const [uploadTargetFolder, setUploadTargetFolder] = useState<string | null>(null);
  const [pdfWidth, setPdfWidth] = useState<number | undefined>(undefined);
  const [showNewResourceFolder, setShowNewResourceFolder] = useState(false);
  const [newResourceFolderName, setNewResourceFolderName] = useState('');
  const [newResourceFolderParentId, setNewResourceFolderParentId] = useState<string | null>(null);
  const [newResourceFolderIcon, setNewResourceFolderIcon] = useState('folder');
  const [newResourceFolderColor, setNewResourceFolderColor] = useState('default');

  // PDF viewer state
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1.0);
  const [showThumbnails, setShowThumbnails] = useState(false);

  // Reset PDF state when resource changes
  useEffect(() => {
    if (selectedResource) {
      setPdfScale(1.0);
      setCurrentPage(1);
      // Measure container after render
      setTimeout(() => {
        if (pdfContainerRef.current) {
          setPdfWidth(pdfContainerRef.current.clientWidth - 64);
        }
      }, 100);
    }
  }, [selectedResource]);

  const deleteFolderMutation = useDeleteFolder();
  const updateFolderMutation = useUpdateFolder();

  // Persist states
  useEffect(() => {
    localStorage.setItem(`subject-tab-${subjectId}`, activeTab);
  }, [activeTab, subjectId]);

  useEffect(() => {
    localStorage.setItem(`resources-${subjectId}`, JSON.stringify(resourceFolders));
  }, [resourceFolders, subjectId]);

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
        onSuccess: () => {
          setIsSaving(false);
        },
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
    } else {
      toast.error('Erro ao criar dados de exemplo', { id: 'seed' });
    }
  };

  // Resource folder functions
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
      // Add to parent folder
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
    setNewResourceFolderColor('default');
    setShowNewResourceFolder(false);
    toast.success('Pasta criada!');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !subjectId) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${subjectId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('resources')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('resources')
        .getPublicUrl(fileName);

      const newFile: ResourceFile = {
        id: Date.now().toString(),
        name: file.name,
        url: publicUrl,
        type: fileExt || 'file',
      };

      if (uploadTargetFolder) {
        // Add to specific folder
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

  const getFolderIcon = (iconId: string) => {
    const found = FOLDER_ICONS.find(i => i.id === iconId);
    return found ? found.icon : Folder;
  };

  const getFolderColor = (colorId: string) => {
    const found = FOLDER_COLORS.find(c => c.id === colorId);
    return found ? found.color : 'text-muted-foreground';
  };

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
        className="flex-1 flex flex-col overflow-hidden"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '240px' }}
      >
        {/* App Header */}
        <AppHeader />

        {/* Top bar */}
        <div className="h-14 px-6 flex items-center justify-between bg-white shrink-0 border-b border-border">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/cadeiras')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
            </Button>
            <h1 className="text-lg font-semibold text-foreground">
              {subject?.name || 'Cadeira'}
            </h1>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'notas' | 'recursos')}>
              <TabsList className="h-8">
                <TabsTrigger value="notas" className="text-xs px-3 h-7">Notas</TabsTrigger>
                <TabsTrigger value="recursos" className="text-xs px-3 h-7">Recursos</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex items-center gap-3">
            {/* Saving indicator */}
            {isSaving && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>A guardar...</span>
              </div>
            )}

            {activeTab === 'notas' && !isReadMode && (
              <Button
                size="sm"
                onClick={() => createNote()}
                disabled={!subjectId}
              >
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
                    fileInputRef.current?.click();
                  }}
                >
                  <Upload className="h-4 w-4 mr-2" /> Carregar
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowNewResourceFolder(true)}
                >
                  <FolderPlus className="h-4 w-4 mr-2" /> Nova pasta
                </Button>
              </>
            )}

            {/* Mode Toggle - only show for notes tab */}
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
            )}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* NOTES TAB */}
          {activeTab === 'notas' && (
            <PanelGroup direction="horizontal" className="flex-1">
              {/* Notes Sidebar */}
              <Panel
                defaultSize={15}
                minSize={8}
                maxSize={35}
                className="bg-white border-r border-border"
              >
                <div className="h-full flex flex-col">
                  {/* Search */}
                  <div className="h-[52px] px-3 flex items-center gap-2 border-b border-border shrink-0">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Pesquisar..."
                        className="pl-8 h-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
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
                          <Button size="sm" variant="outline" onClick={() => createNote()} className="w-full">
                            <Plus className="h-3 w-3 mr-1.5" />
                            Criar primeira nota
                          </Button>
                          <Button size="sm" variant="ghost" onClick={handleSeedDemoData} className="w-full text-xs">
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
                        onCreateSubfolder={() => {
                          setNewFolderParentId(folder.id);
                          setShowNewFolder(true);
                        }}
                        onRenameFolder={() => startRenameFolder(folder.id, folder.name)}
                        onDeleteFolder={() => deleteFolder(folder.id)}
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
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-[15px] text-muted-foreground hover:bg-secondary/50 transition-colors mt-2"
                        onClick={() => {
                          setNewFolderParentId(null);
                          setShowNewFolder(true);
                        }}
                      >
                        <FolderPlus className="h-4 w-4" />
                        Nova pasta
                      </button>
                    )}
                  </div>
                </div>
              </Panel>

              <PanelResizeHandle className="w-0.5 bg-transparent hover:bg-primary/40 hover:w-1 transition-all cursor-col-resize" />

              {/* Editor */}
              <Panel className="bg-white">
                <div className="h-full flex flex-col min-h-0">
                  {selectedNote ? (
                    <>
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
              </Panel>
            </PanelGroup>
          )}

          {/* RESOURCES TAB */}
          {activeTab === 'recursos' && (
            <PanelGroup direction="horizontal" className="flex-1">
              {/* Resources Sidebar */}
              <Panel
                defaultSize={15}
                minSize={8}
                maxSize={35}
                className="bg-white border-r border-border"
              >
                <div className="h-full flex flex-col">
                  <div className="h-[52px] px-3 flex items-center gap-2 border-b border-border shrink-0">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Pesquisar..."
                        className="pl-8 h-9"
                        value={resourceSearchQuery}
                        onChange={(e) => setResourceSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2">
                    {/* Empty state */}
                    {resourceFolders.length === 0 && rootResources.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <FolderPlus className="h-12 w-12 text-muted-foreground/30 mb-3" />
                        <p className="text-sm font-medium text-muted-foreground mb-1">
                          Ainda não tens recursos
                        </p>
                        <p className="text-xs text-muted-foreground/70 mb-4">
                          Cria uma pasta ou carrega um ficheiro
                        </p>
                        <div className="flex flex-col gap-2 w-full">
                          <Button size="sm" variant="outline" onClick={() => {
                            setUploadTargetFolder(null);
                            fileInputRef.current?.click();
                          }} className="w-full">
                            <Upload className="h-3 w-3 mr-1.5" />
                            Carregar ficheiro
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Resource folders */}
                    {resourceFolders.map((folder) => (
                      <ResourceFolderItem
                        key={folder.id}
                        folder={folder}
                        expanded={expandedResourceFolders.has(folder.id)}
                        onToggle={() => {
                          setExpandedResourceFolders(prev => {
                            const next = new Set(prev);
                            if (next.has(folder.id)) next.delete(folder.id);
                            else next.add(folder.id);
                            return next;
                          });
                        }}
                        selectedResourceUrl={selectedResource?.url}
                        onResourceSelect={setSelectedResource}
                        onUpload={(folderId: string) => {
                          setUploadTargetFolder(folderId);
                          fileInputRef.current?.click();
                        }}
                        onCreateSubfolder={(parentId: string) => {
                          setNewResourceFolderParentId(parentId);
                          setShowNewResourceFolder(true);
                        }}
                        getFolderIcon={getFolderIcon}
                        getFolderColor={getFolderColor}
                        expandedFolders={expandedResourceFolders}
                        toggleFolder={(id: string) => {
                          setExpandedResourceFolders(prev => {
                            const next = new Set(prev);
                            if (next.has(id)) next.delete(id);
                            else next.add(id);
                            return next;
                          });
                        }}
                      />
                    ))}

                    {/* Root resources */}
                    {rootResources.length > 0 && (
                      <div className="mt-2">
                        {rootResources.map((file) => (
                          <button
                            key={file.id}
                            className={cn(
                              "w-full flex items-center gap-2 px-2 py-1.5 rounded text-[15px] transition-colors group",
                              selectedResource?.url === file.url
                                ? "bg-secondary text-foreground"
                                : "hover:bg-secondary/50 text-muted-foreground"
                            )}
                            onClick={() => setSelectedResource(file)}
                            title={file.name}
                          >
                            <File className="h-4 w-4 shrink-0" />
                            <span className="truncate text-left flex-1">{file.name}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* New folder button */}
                    <button
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-[15px] text-muted-foreground hover:bg-secondary/50 transition-colors mt-2"
                      onClick={() => {
                        setNewResourceFolderParentId(null);
                        setShowNewResourceFolder(true);
                      }}
                    >
                      <FolderPlus className="h-4 w-4" />
                      Nova pasta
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
                      <div className="h-[52px] px-4 flex items-center justify-between bg-white border-b border-border shrink-0">
                        <span className="text-sm font-medium truncate">{selectedResource.name}</span>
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
                          <Button variant="ghost" size="sm" onClick={() => setSelectedResource(null)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {/* PDF Content */}
                      <div
                        ref={pdfContainerRef}
                        className="flex-1 overflow-auto p-4 flex justify-center"
                        onLoad={() => {
                          if (pdfContainerRef.current) {
                            setPdfWidth(pdfContainerRef.current.clientWidth - 32);
                          }
                        }}
                      >
                        <Document
                          file={selectedResource.url}
                          onLoadSuccess={({ numPages }) => {
                            setNumPages(numPages);
                            setCurrentPage(1);
                            // Auto-fit to container width
                            if (pdfContainerRef.current) {
                              setPdfWidth(pdfContainerRef.current.clientWidth - 64);
                            }
                          }}
                          loading={<p className="text-muted-foreground">A carregar PDF...</p>}
                          error={<p className="text-destructive">Erro ao carregar PDF</p>}
                        >
                          <Page
                            pageNumber={currentPage}
                            width={pdfWidth ? pdfWidth * pdfScale : undefined}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                          />
                        </Document>
                      </div>
                      {/* Page navigation */}
                      {numPages > 1 && (
                        <div className="h-10 px-4 flex items-center justify-center gap-4 bg-white border-t border-border shrink-0">
                          <Button variant="ghost" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage(p => p - 1)}>
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">
                            {currentPage} / {numPages}
                          </span>
                          <Button variant="ghost" size="sm" disabled={currentPage >= numPages} onClick={() => setCurrentPage(p => p + 1)}>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <File className="h-12 w-12 mx-auto mb-3 opacity-20" />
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
                  <Panel defaultSize={15} minSize={10} maxSize={25} className="bg-white border-l border-border">
                    <div className="h-full flex flex-col">
                      <div className="h-[52px] px-3 flex items-center border-b border-border shrink-0">
                        <span className="text-sm font-medium">Miniaturas</span>
                      </div>
                      <div className="flex-1 overflow-y-auto p-2">
                        <Document file={selectedResource.url}>
                          {Array.from({ length: numPages }, (_, i) => (
                            <button
                              key={i}
                              className={cn(
                                "w-full mb-2 p-1 rounded border-2 transition-colors",
                                currentPage === i + 1 ? "border-primary" : "border-transparent hover:border-border"
                              )}
                              onClick={() => setCurrentPage(i + 1)}
                            >
                              <Page pageNumber={i + 1} width={100} renderTextLayer={false} renderAnnotationLayer={false} />
                              <span className="text-xs text-muted-foreground mt-1 block">{i + 1}</span>
                            </button>
                          ))}
                        </Document>
                      </div>
                    </div>
                  </Panel>
                </>
              )}
            </PanelGroup>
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
            <div className="flex gap-4">
              <div className="flex-1">
                <Label>Ícone</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {FOLDER_ICONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setNewResourceFolderIcon(item.id)}
                        className={cn(
                          "p-2 rounded-lg border-2 transition-colors",
                          newResourceFolderIcon === item.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                        )}
                        title={item.label}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex-1">
                <Label>Cor</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {FOLDER_COLORS.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setNewResourceFolderColor(item.id)}
                      className={cn(
                        "w-8 h-8 rounded-lg border-2 transition-colors flex items-center justify-center",
                        newResourceFolderColor === item.id ? "border-primary" : "border-border hover:border-primary/50"
                      )}
                      title={item.label}
                    >
                      <div className={cn("w-4 h-4 rounded-full", item.color.replace('text-', 'bg-'))} />
                    </button>
                  ))}
                </div>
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
    </div>
  );
}

// Note item component
function NoteItem({
  note,
  isSelected,
  onSelect,
  onTogglePin,
  onDelete,
  onRename,
  isReadMode = false,
}: {
  note: { id: string; title: string; isPinned?: boolean };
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
        'w-full flex items-center gap-2 px-2 py-1.5 rounded text-[15px] transition-colors group',
        isSelected ? 'bg-secondary text-foreground' : 'hover:bg-secondary/50 text-muted-foreground'
      )}
      onClick={onSelect}
      title={note.title}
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

// Folder item component with nested support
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
  onCreateSubfolder,
  onRenameFolder,
  onDeleteFolder,
  isReadMode = false,
  getFolderIcon,
  getFolderColor,
  expandedFolders,
  toggleFolder,
  depth = 0,
}: any) {
  const notes = folder.notes || [];
  const subfolders = folder.children || folder.subfolders || [];
  const FolderIcon = getFolderIcon(folder.icon || 'folder');
  const folderColor = getFolderColor(folder.color || 'default');

  return (
    <div className="mb-1" style={{ marginLeft: depth > 0 ? '12px' : 0 }}>
      <div
        className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-[15px] hover:bg-secondary/50 transition-colors group cursor-pointer"
        onClick={onToggle}
        title={folder.name}
      >
        <div className="h-4 w-4 flex items-center justify-center shrink-0">
          {expanded ? (
            <FolderOpen className={cn("h-4 w-4", folderColor)} />
          ) : (
            <FolderIcon className={cn("h-4 w-4", folderColor)} />
          )}
        </div>
        <span className="flex-1 truncate text-left text-muted-foreground">{folder.name}</span>
        {!isReadMode && (
          <div className="opacity-0 group-hover:opacity-100 flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateNote(); }}>
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Nova nota
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCreateSubfolder(); }}>
                  <FolderPlus className="mr-2 h-3.5 w-3.5" />
                  Nova subpasta
                </DropdownMenuItem>
                <DropdownMenuSeparator />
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
      {expanded && (
        <div className="ml-3 mt-0.5">
          {/* Nested subfolders */}
          {subfolders.map((subfolder: any) => (
            <FolderItem
              key={subfolder.id}
              folder={subfolder}
              expanded={expandedFolders.has(subfolder.id)}
              onToggle={() => toggleFolder(subfolder.id)}
              selectedNoteId={selectedNoteId}
              onNoteSelect={onNoteSelect}
              onTogglePin={onTogglePin}
              onDeleteNote={onDeleteNote}
              onRenameNote={onRenameNote}
              onCreateNote={() => onCreateNote(subfolder.id)}
              onCreateSubfolder={onCreateSubfolder}
              onRenameFolder={() => onRenameFolder(subfolder.id, subfolder.name)}
              onDeleteFolder={() => onDeleteFolder(subfolder.id)}
              isReadMode={isReadMode}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              depth={depth + 1}
            />
          ))}
          {/* Notes in folder */}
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

// Resource folder item component
function ResourceFolderItem({
  folder,
  expanded,
  onToggle,
  selectedResourceUrl,
  onResourceSelect,
  onUpload,
  onCreateSubfolder,
  getFolderIcon,
  getFolderColor,
  expandedFolders,
  toggleFolder,
  depth = 0,
}: any) {
  const FolderIcon = getFolderIcon(folder.icon || 'folder');
  const folderColor = getFolderColor(folder.color || 'default');

  return (
    <div className="mb-1" style={{ marginLeft: depth > 0 ? '12px' : 0 }}>
      <div
        className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-[15px] hover:bg-secondary/50 transition-colors group cursor-pointer"
        onClick={onToggle}
        title={folder.name}
      >
        <div className="h-4 w-4 flex items-center justify-center shrink-0">
          {expanded ? (
            <FolderOpen className={cn("h-4 w-4", folderColor)} />
          ) : (
            <FolderIcon className={cn("h-4 w-4", folderColor)} />
          )}
        </div>
        <span className="flex-1 truncate text-left text-muted-foreground">{folder.name}</span>
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
          <button
            className="p-1 hover:bg-secondary rounded transition-colors"
            onClick={(e) => { e.stopPropagation(); onUpload(folder.id); }}
            title="Carregar ficheiro"
          >
            <Upload className="h-3 w-3" />
          </button>
          <button
            className="p-1 hover:bg-secondary rounded transition-colors"
            onClick={(e) => { e.stopPropagation(); onCreateSubfolder(folder.id); }}
            title="Nova subpasta"
          >
            <FolderPlus className="h-3 w-3" />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="ml-3 mt-0.5">
          {/* Nested subfolders */}
          {folder.subfolders?.map((subfolder: any) => (
            <ResourceFolderItem
              key={subfolder.id}
              folder={subfolder}
              expanded={expandedFolders.has(subfolder.id)}
              onToggle={() => toggleFolder(subfolder.id)}
              selectedResourceUrl={selectedResourceUrl}
              onResourceSelect={onResourceSelect}
              onUpload={onUpload}
              onCreateSubfolder={onCreateSubfolder}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              depth={depth + 1}
            />
          ))}
          {/* Files */}
          {folder.files?.map((file: any) => (
            <button
              key={file.id}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 rounded text-[15px] transition-colors",
                selectedResourceUrl === file.url
                  ? "bg-secondary text-foreground"
                  : "hover:bg-secondary/50 text-muted-foreground"
              )}
              onClick={() => onResourceSelect(file)}
              title={file.name}
            >
              <File className="h-4 w-4 shrink-0" />
              <span className="truncate text-left flex-1">{file.name}</span>
            </button>
          ))}
          {(!folder.files || folder.files.length === 0) && (!folder.subfolders || folder.subfolders.length === 0) && (
            <div className="px-2 py-2 text-xs text-muted-foreground/70">
              Pasta vazia
            </div>
          )}
        </div>
      )}
    </div>
  );
}
