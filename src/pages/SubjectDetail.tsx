import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from '@/components/layout/AppSidebar';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
// Tabs replaced with custom underline-style buttons
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Plus, ArrowLeft, Folder, FolderPlus, Eye, Pencil, Upload, Loader2, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star, FileText } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { useResourceFolders, useCreateResourceFolder, useDeleteResourceFolder, useCreateResourceFiles, useDeleteResourceFile, useMigrateResources, useMoveResourceFile } from '@/hooks/use-resource-folders';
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
import { logger } from '@/lib/logger';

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
  const queryClient = useQueryClient();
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
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Listen for viewport changes
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (!e.matches) setMobileSidebarOpen(false);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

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

  // Keyboard shortcuts for tabs (Alt+1, Alt+2, Alt+3)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey) {
        if (e.key === '1') {
          e.preventDefault();
          setActiveTab('notas');
        } else if (e.key === '2') {
          e.preventDefault();
          setActiveTab('recursos');
        } else if (e.key === '3') {
          e.preventDefault();
          setActiveTab('avaliacoes');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  // Resources state (from Supabase)
  const { data: resourceData, isLoading: resourcesLoading } = useResourceFolders(subjectId || '');
  const createResourceFolderMutation = useCreateResourceFolder();
  const deleteResourceFolderMutation = useDeleteResourceFolder();
  const createResourceFilesMutation = useCreateResourceFiles();
  const deleteResourceFileMutation = useDeleteResourceFile();
  const moveResourceFileMutation = useMoveResourceFile();
  const migrateResourcesMutation = useMigrateResources();

  const resourceFolders = resourceData?.folders ?? [];
  const rootResources = resourceData?.rootFiles ?? [];
  const [selectedResource, setSelectedResource] = useState<ResourceFile | null>(null);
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

  // One-time migration: localStorage → Supabase
  useEffect(() => {
    if (!subjectId || resourcesLoading || migrateResourcesMutation.isPending) return;
    // Only migrate if Supabase is empty and localStorage has data
    if (resourceFolders.length > 0 || rootResources.length > 0) return;

    const savedFolders = localStorage.getItem(`resources-${subjectId}`);
    const savedRootFiles = localStorage.getItem(`resources-root-${subjectId}`);
    let localFolders: ResourceFolder[] = [];
    let localRootFiles: ResourceFile[] = [];

    try { if (savedFolders) localFolders = JSON.parse(savedFolders); } catch { /* ignore */ }
    try { if (savedRootFiles) localRootFiles = JSON.parse(savedRootFiles); } catch { /* ignore */ }

    if (localFolders.length === 0 && localRootFiles.length === 0) return;

    migrateResourcesMutation.mutate(
      { subjectId, folders: localFolders, rootFiles: localRootFiles },
      {
        onSuccess: () => {
          localStorage.removeItem(`resources-${subjectId}`);
          localStorage.removeItem(`resources-root-${subjectId}`);
          localStorage.removeItem(`selectedResource-${subjectId}`);
          toast.success('Recursos migrados para a cloud!');
        },
        onError: (error) => {
          logger.error('Migration error', error);
        },
      },
    );
  }, [subjectId, resourcesLoading, resourceFolders.length, rootResources.length]);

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
    // Don't auto-select first note - show gallery view instead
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
      logger.error('Erro ao criar nota', error);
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
      logger.error('Erro ao criar pasta', error);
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
          logger.error('Erro ao guardar nota', error);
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
    // setTimeout(0) defers the AlertDialog open until after the DropdownMenu has
    // finished its close animation — avoids Radix UI focus-management conflicts.
    setTimeout(async () => {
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
    }, 0);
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

  const deleteFolder = (folderId: string) => {
    setTimeout(async () => {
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
    }, 0);
  };

  const handleSeedDemoData = async () => {
    if (!subjectId) {
      toast.error('Cadeira não carregada');
      return;
    }
    toast.loading('A criar dados de exemplo...', { id: 'seed' });
    const result = await seedDemoDataForSubject(subjectId);
    if (result.success) {
      // Invalidate queries to refetch notes and folders
      await queryClient.invalidateQueries({ queryKey: ['notes', subjectId] });
      await queryClient.invalidateQueries({ queryKey: ['folders', subjectId] });
      toast.success('Dados de exemplo criados!', { id: 'seed' });
    } else {
      toast.error('Erro ao criar dados de exemplo', { id: 'seed' });
    }
  };

  // Move note between folders (drag & drop)
  const handleMoveNote = async (noteId: string, targetFolderId: string | null) => {
    try {
      await updateNoteMutation.mutateAsync({
        id: noteId,
        updates: { folder_id: targetFolderId },
      });
      // Also refresh folder tree to update note counts
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', subjectId] });
      toast.success(targetFolderId ? 'Nota movida para a pasta' : 'Nota movida para a raiz');
    } catch {
      toast.error('Erro ao mover nota');
    }
  };

  // Move resource file between folders (drag & drop)
  const handleMoveResourceFile = async (fileId: string, targetFolderId: string | null) => {
    if (!subjectId) return;
    try {
      await moveResourceFileMutation.mutateAsync({ id: fileId, targetFolderId, subjectId });
      toast.success(targetFolderId ? 'Ficheiro movido para a pasta' : 'Ficheiro movido para a raiz');
    } catch {
      toast.error('Erro ao mover ficheiro');
    }
  };

  // Resource handlers
  const deleteResourceFolder = async (folderId: string) => {
    if (!subjectId) return;
    try {
      await deleteResourceFolderMutation.mutateAsync({ id: folderId, subjectId });
      if (selectedResource) {
        const isInFolder = (folders: ResourceFolder[]): boolean => {
          return folders.some(f =>
            (f.id === folderId && f.files.some(file => file.url === selectedResource?.url)) ||
            isInFolder(f.subfolders)
          );
        };
        if (isInFolder(resourceFolders)) setSelectedResource(null);
      }
      toast.success('Pasta eliminada');
    } catch {
      toast.error('Erro ao eliminar pasta');
    }
  };

  const deleteResourceFile = async (fileId: string, _parentFolderId: string | null) => {
    if (!subjectId) return;
    try {
      await deleteResourceFileMutation.mutateAsync({ id: fileId, subjectId });
      if (selectedResource && selectedResource.id === fileId) setSelectedResource(null);
      toast.success('Ficheiro eliminado');
    } catch {
      toast.error('Erro ao eliminar ficheiro');
    }
  };

  const createResourceFolder = async () => {
    if (!subjectId || !newResourceFolderName.trim()) {
      toast.error(!subjectId ? 'A cadeira ainda não foi carregada.' : 'Por favor, insere um nome para a pasta.');
      return;
    }
    try {
      await createResourceFolderMutation.mutateAsync({
        subject_id: subjectId,
        parent_id: newResourceFolderParentId,
        name: newResourceFolderName,
        icon: newResourceFolderIcon,
        color: newResourceFolderColor,
      });
      setNewResourceFolderName('');
      setNewResourceFolderParentId(null);
      setNewResourceFolderIcon('folder');
      setNewResourceFolderColor(defaultFolderColor);
      setShowNewResourceFolder(false);
      toast.success('Pasta criada!');
    } catch {
      toast.error('Erro ao criar pasta');
    }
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
      await createResourceFilesMutation.mutateAsync({
        subjectId,
        files: [{
          subject_id: subjectId,
          folder_id: uploadTargetFolder,
          name: file.name,
          url: publicUrl,
          file_type: fileExt || 'file',
        }],
      });
      toast.success('Ficheiro carregado!');
    } catch (error) {
      logger.error('Upload error', error);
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
      <div className="h-screen bg-background flex overflow-hidden">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggle={handleSidebarToggle}
          width={sidebarWidth}
          onWidthChange={handleSidebarWidthChange}
          isMobile={isMobile}
          mobileOpen={mobileSidebarOpen}
          onMobileOpenChange={setMobileSidebarOpen}
        />
        <div
          className="flex-1 flex flex-col items-center justify-center"
          style={{ marginLeft: isMobile ? 0 : (sidebarCollapsed ? 64 : sidebarWidth) }}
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
    <div className="h-screen bg-background flex overflow-hidden">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={handleSidebarToggle}
        width={sidebarWidth}
        onWidthChange={handleSidebarWidthChange}
        isMobile={isMobile}
        mobileOpen={mobileSidebarOpen}
        onMobileOpenChange={setMobileSidebarOpen}
      />

      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{ marginLeft: isMobile ? 0 : (sidebarCollapsed ? 64 : sidebarWidth) }}
      >
        <AppHeader onMenuClick={() => setMobileSidebarOpen(true)} />

        {/* Top bar */}
        <div className="shrink-0 bg-card border-b border-border">
          {/* Row 1: Back + Subject name + Actions */}
          <div className="h-12 px-4 md:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Button variant="ghost" size="sm" onClick={() => navigate('/cadeiras')} className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground shrink-0">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-base md:text-lg font-semibold text-foreground truncate">
                {subject?.name || 'Cadeira'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {/* Tabs - Modern design with smooth animations */}
              <div className="flex items-center gap-1 bg-secondary/50 rounded-xl p-1 mr-2">
                {([
                  { key: 'notas', label: 'Notas', shortcut: '1' },
                  { key: 'recursos', label: 'Recursos', shortcut: '2' },
                  { key: 'avaliacoes', label: 'Avaliações', shortcut: '3' },
                ] as const).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "relative px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ease-out",
                      "hover:bg-card/50",
                      activeTab === tab.key
                        ? "text-foreground bg-card shadow-sm scale-105"
                        : "text-muted-foreground hover:text-foreground hover:scale-102"
                    )}
                    title={`${tab.label} (Alt+${tab.shortcut})`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {isSaving && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="text-xs">A guardar...</span>
                </div>
              )}

              {activeTab === 'notas' && !isReadMode && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" disabled={!subjectId} variant="outline" className="h-8 px-3 text-xs">
                      <Plus className="h-3.5 w-3.5 mr-1.5" />
                      Novo
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => createNote()}>
                      <FileText className="h-4 w-4 mr-2" />
                      Nota
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowNewFolder(true)}>
                      <Folder className="h-4 w-4 mr-2" />
                      Pasta
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {activeTab === 'recursos' && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="outline" className="h-8 px-3 text-xs">
                      <Plus className="h-3.5 w-3.5 mr-1.5" />
                      Novo
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => {
                      setUploadTargetFolder(null);
                      setShowMultiUpload(true);
                    }}>
                      <Upload className="h-4 w-4 mr-2" />
                      Carregar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setShowNewResourceFolder(true)}>
                      <FolderPlus className="h-4 w-4 mr-2" />
                      Pasta
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {activeTab === 'avaliacoes' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => gradesTabRef.current?.openNewGrade()}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Nova
                </Button>
              )}
            </div>
          </div>

        </div>

        {/* Content area */}
        <div className="flex-1 min-h-0 overflow-hidden w-full modern-tab-content" key={activeTab}>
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
              onMoveNote={handleMoveNote}
              folderTree={folderTree}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              isReadMode={isReadMode}
              isLoading={notesLoading || subjectLoading || foldersLoading}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              subjectId={subjectId}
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
                setShowNewResourceFolder(true);
              }}
              onDeleteFolder={deleteResourceFolder}
              onDeleteFile={deleteResourceFile}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              onMoveFile={handleMoveResourceFile}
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
              if (!subjectId) return;
              const fileRecords = uploadedFiles.map(f => ({
                subject_id: subjectId,
                folder_id: uploadTargetFolder,
                name: f.name,
                url: f.url,
                file_type: f.type || 'file',
              }));

              createResourceFilesMutation.mutate(
                { subjectId, files: fileRecords },
                {
                  onSuccess: () => {
                    setShowMultiUpload(false);
                    setUploadTargetFolder(null);
                  },
                  onError: () => {
                    toast.error('Erro ao guardar ficheiros');
                  },
                },
              );
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
