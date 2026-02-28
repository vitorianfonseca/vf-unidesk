import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
// Tabs replaced with custom underline-style buttons
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Plus, ArrowLeft, Folder, Loader2, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star, FileText, FolderPlus, Search, Sparkles, Upload, File, Trash2, RotateCcw, X, WandSparkles } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent, useTrashedNotes, useRestoreNote, usePermanentDeleteNote } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { useResourceFolders, useCreateResourceFolder, useDeleteResourceFolder, useCreateResourceFiles, useDeleteResourceFile, useMigrateResources, useMoveResourceFile, useRenameResourceFile, useTrashedResourceFiles, useRestoreResourceFile, usePermanentDeleteResourceFile } from '@/hooks/use-resource-folders';
import { cn } from '@/lib/utils';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';
import { toast } from 'sonner';
import { MultiFileUpload } from '@/components/upload/MultiFileUpload';
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from '@/components/layout/AppSidebar';
import { NoteItem } from '@/components/subjects/NoteItem';
import { FolderItem } from '@/components/subjects/FolderItem';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { NotesTab } from '@/components/subjects/NotesTab';
import { ResourcesTab } from '@/components/subjects/ResourcesTab';
import { AiNoteGeneratorDialog, type SimpleResourceFile } from '@/components/subjects/AiNoteGeneratorDialog';
import { GradesTab, type GradesTabRef } from '@/components/subjects/GradesTab';
import { ResourceFolderItem, type ResourceFile, type ResourceFolder } from '@/components/subjects/ResourceFolderItem';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { logger } from '@/lib/logger';
import type { Note } from '@/types/subjects';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';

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
  content_type?: string;
  isPinned?: boolean;
  folder_id?: string;
};

export default function SubjectDetail() {
  const navigate = useNavigate();

  const { id: subjectId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data: subject, isLoading: subjectLoading } = useSubject(subjectId || '');

  // App sidebar state (persisted)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem("sidebarCollapsed") === "true");
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    return saved ? parseInt(saved, 10) : SIDEBAR_DEFAULT_WIDTH;
  });
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    const handler = (e: MediaQueryListEvent) => { setIsMobile(e.matches); if (!e.matches) setMobileSidebarOpen(false); };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const handleSidebarToggle = useCallback(() => {
    setSidebarCollapsed(prev => { const v = !prev; localStorage.setItem("sidebarCollapsed", String(v)); return v; });
  }, []);

  const handleSidebarWidthChange = useCallback((w: number) => {
    setSidebarWidth(w); localStorage.setItem("sidebarWidth", String(w));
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
  const [selectedId, setSelectedId] = useState<string>(() => {
    return localStorage.getItem(`selectedNote-${subjectId}`) || '';
  });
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
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteFolderId, setNewNoteFolderId] = useState<string | undefined>(undefined);
  const [renameNoteId, setRenameNoteId] = useState<string | null>(null);
  const [renameNoteTitle, setRenameNoteTitle] = useState('');
  const [renameFolderId, setRenameFolderId] = useState<string | null>(null);
  const [renameFolderName, setRenameFolderName] = useState('');
  const [renameFileId, setRenameFileId] = useState<string | null>(null);
  const [renameFileName, setRenameFileName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Refs for Delete keyboard shortcut
  const selectedIdRef = useRef(selectedId);     // always tracks current selectedId
  const focusedFolderIdRef = useRef<string | null>(null); // set when user clicks a folder row
  const deleteNoteRef = useRef<(id: string, e?: React.MouseEvent) => void>(() => {});
  const deleteFolderRef = useRef<(id: string) => void>(() => {});

  // Tab state
  const [activeTab, setActiveTab] = useState<'notas' | 'recursos' | 'avaliacoes' | 'lixo'>(() => {
    const saved = localStorage.getItem(`subject-tab-${subjectId}`);
    if (saved === 'recursos' || saved === 'avaliacoes' || saved === 'lixo') return saved;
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

  // Delete key shortcut — deletes the focused note or folder in the sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const active = document.activeElement;
      if (!active) return;
      const tag = active.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      // Only block Delete when the user is actively editing inside the editor panel
      if ((active as HTMLElement).closest('.modern-editor-panel')) return;
      if (activeTabRef.current !== 'notas') return;
      // Folder click takes priority; otherwise delete the selected note
      if (focusedFolderIdRef.current) {
        e.preventDefault();
        deleteFolderRef.current(focusedFolderIdRef.current);
        focusedFolderIdRef.current = null;
      } else if (selectedIdRef.current) {
        e.preventDefault();
        deleteNoteRef.current(selectedIdRef.current);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Arc-style trackpad horizontal swipe to switch tabs
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  useEffect(() => {
    const TABS = ['notas', 'recursos', 'avaliacoes'] as const;
    const THRESHOLD = 55;
    let accX = 0;
    let cooldown = false;

    const handleWheel = (e: WheelEvent) => {
      // Ignore vertically-dominant scrolls (normal page scroll)
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) * 0.8) return;
      if (Math.abs(e.deltaX) < 2) return;
      if (cooldown) return;

      accX += e.deltaX;

      if (Math.abs(accX) >= THRESHOLD) {
        const cur = activeTabRef.current;
        if (cur === 'lixo') { accX = 0; return; }
        const idx = TABS.indexOf(cur);
        if (accX > 0 && idx < TABS.length - 1) {
          setActiveTab(TABS[idx + 1]);
        } else if (accX < 0 && idx > 0) {
          setActiveTab(TABS[idx - 1]);
        }
        accX = 0;
        cooldown = true;
        setTimeout(() => { cooldown = false; accX = 0; }, 650);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  // Grades tab ref
  const gradesTabRef = useRef<GradesTabRef>(null);

  // Confirm dialog
  const { confirm, confirmDialogJsx } = useConfirmDialog();


  // Resources state (from Supabase)
  const { data: resourceData, isLoading: resourcesLoading } = useResourceFolders(subjectId || '');
  const createResourceFolderMutation = useCreateResourceFolder();
  const deleteResourceFolderMutation = useDeleteResourceFolder();
  const createResourceFilesMutation = useCreateResourceFiles();
  const deleteResourceFileMutation = useDeleteResourceFile();
  const moveResourceFileMutation = useMoveResourceFile();
  const renameResourceFileMutation = useRenameResourceFile();
  const migrateResourcesMutation = useMigrateResources();
  const { data: trashedNotes = [] } = useTrashedNotes(subjectId || '');
  const { data: trashedFiles = [] } = useTrashedResourceFiles(subjectId || '');
  const [previewTrashNote, setPreviewTrashNote] = useState<Note | null>(null);
  const restoreNoteMutation = useRestoreNote();
  const permanentDeleteNoteMutation = usePermanentDeleteNote();
  const restoreFileMutation = useRestoreResourceFile();
  const permanentDeleteFileMutation = usePermanentDeleteResourceFile();

  const resourceFolders = resourceData?.folders ?? [];
  const rootResources = resourceData?.rootFiles ?? [];
  const [selectedResource, setSelectedResource] = useState<ResourceFile | null>(null);
  const hasRestoredResource = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetFolder, setUploadTargetFolder] = useState<string | null>(null);
  const [showMultiUpload, setShowMultiUpload] = useState(false);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showNewResourceFolder, setShowNewResourceFolder] = useState(false);
  const [newResourceFolderName, setNewResourceFolderName] = useState('');
  const [newResourceFolderParentId, setNewResourceFolderParentId] = useState<string | null>(null);
  const [newResourceFolderIcon, setNewResourceFolderIcon] = useState('folder');
  const [newResourceFolderColor, setNewResourceFolderColor] = useState('default');
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`expandedResourceFolders-${subjectId}`);
    if (saved) { try { return new Set(JSON.parse(saved)); } catch { return new Set(); } }
    return new Set();
  });
  const [resourceSearchQuery, setResourceSearchQuery] = useState('');

  // Drag-to-reorder (local session order — persists within the tab)
  const [localFolderOrder, setLocalFolderOrder] = useState<string[] | null>(null);
  const [localRootNoteOrder, setLocalRootNoteOrder] = useState<string[] | null>(null);
  const [localResourceFolderOrder, setLocalResourceFolderOrder] = useState<string[] | null>(null);
  // Combined drag-over state — single object avoids double re-renders; ref skips redundant updates
  const [sidebarDropTarget, setSidebarDropTarget] = useState<{ id: string; pos: 'before' | 'after' } | null>(null);
  const sidebarDropTargetRef = useRef<{ id: string; pos: 'before' | 'after' } | null>(null);
  const setDropTarget = useCallback((id: string | null, pos: 'before' | 'after' = 'after') => {
    if (id === null) {
      if (sidebarDropTargetRef.current !== null) { sidebarDropTargetRef.current = null; setSidebarDropTarget(null); }
    } else {
      const cur = sidebarDropTargetRef.current;
      if (cur?.id !== id || cur?.pos !== pos) { const next = { id, pos }; sidebarDropTargetRef.current = next; setSidebarDropTarget(next); }
    }
  }, []);

  // Persist selected note
  useEffect(() => {
    if (subjectId) localStorage.setItem(`selectedNote-${subjectId}`, selectedId);
  }, [selectedId, subjectId]);

  // Restore selected resource after data loads
  useEffect(() => {
    if (hasRestoredResource.current || resourcesLoading) return;
    const savedId = localStorage.getItem(`selectedResource-${subjectId}`);
    if (!savedId) { hasRestoredResource.current = true; return; }
    const findInFolders = (folders: ResourceFolder[]): ResourceFile | null => {
      for (const folder of folders) {
        const found = folder.files.find(f => f.id === savedId);
        if (found) return found;
        const sub = findInFolders(folder.subfolders);
        if (sub) return sub;
      }
      return null;
    };
    const found = rootResources.find(f => f.id === savedId) || findInFolders(resourceFolders);
    if (found) setSelectedResource(found);
    hasRestoredResource.current = true;
  }, [resourcesLoading, resourceFolders, rootResources]);

  // Save selected resource ID — skip until restore has run to avoid overwriting the saved value
  useEffect(() => {
    if (!hasRestoredResource.current) return;
    if (subjectId) localStorage.setItem(`selectedResource-${subjectId}`, selectedResource?.id || '');
  }, [selectedResource, subjectId]);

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
      content_type: n.content_type,
      isPinned: n.is_favorite ?? false,
      folder_id: n.folder_id || undefined,
    }));
    setNotes(mapped);
    // Don't auto-select first note - show gallery view instead
  }, [remoteNotes]);

  const selectedNote = useMemo(() => {
    return notes.find(n => n.id === selectedId) || null;
  }, [notes, selectedId]);

  const filteredResourceFolders = useMemo(() => {
    if (!resourceSearchQuery.trim()) return resourceFolders;
    const filterFolder = (folder: ResourceFolder): ResourceFolder | null => {
      const q = resourceSearchQuery.toLowerCase();
      const folderMatches = folder.name.toLowerCase().includes(q);
      const matchingFiles = folder.files.filter(f => f.name.toLowerCase().includes(q));
      const matchingSubfolders = folder.subfolders.map(filterFolder).filter((s): s is ResourceFolder => s !== null);
      if (folderMatches || matchingFiles.length > 0 || matchingSubfolders.length > 0) {
        return { ...folder, files: folderMatches ? folder.files : matchingFiles, subfolders: folderMatches ? folder.subfolders : matchingSubfolders };
      }
      return null;
    };
    return resourceFolders.map(filterFolder).filter((f): f is ResourceFolder => f !== null);
  }, [resourceFolders, resourceSearchQuery]);

  const filteredRootResources = useMemo(() => {
    if (!resourceSearchQuery.trim()) return rootResources;
    const q = resourceSearchQuery.toLowerCase();
    return rootResources.filter(f => f.name.toLowerCase().includes(q));
  }, [rootResources, resourceSearchQuery]);

  // Flat list of all resource files (for AI dialog)
  const allResourceFiles = useMemo((): SimpleResourceFile[] => {
    const collect = (folders: typeof resourceFolders): SimpleResourceFile[] =>
      folders.flatMap(f => [
        ...f.files.map(file => ({ id: file.id, name: file.name, url: file.url })),
        ...collect(f.subfolders),
      ]);
    return [
      ...rootResources.map(f => ({ id: f.id, name: f.name, url: f.url })),
      ...collect(resourceFolders),
    ];
  }, [rootResources, resourceFolders]);

  // Derived display arrays respecting local drag-to-reorder order
  const displayFolders = useMemo(() =>
    localFolderOrder
      ? localFolderOrder.map(id => folderTree.find(f => f.id === id)).filter((f): f is typeof folderTree[0] => !!f)
      : folderTree,
  [localFolderOrder, folderTree]);

  const displayRootNotes = useMemo(() => {
    const base = notes.filter(n => !n.isPinned && !n.folder_id && (!searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())));
    return localRootNoteOrder
      ? localRootNoteOrder.map(id => base.find(n => n.id === id)).filter((n): n is typeof base[0] => !!n)
      : base;
  }, [localRootNoteOrder, notes, searchQuery]);

  const displayResourceFolders = useMemo(() =>
    localResourceFolderOrder
      ? localResourceFolderOrder.map(id => filteredResourceFolders.find(f => f.id === id)).filter((f): f is typeof filteredResourceFolders[0] => !!f)
      : filteredResourceFolders,
  [localResourceFolderOrder, filteredResourceFolders]);

  const reorderById = useCallback(<T extends { id: string }>(list: T[], dragId: string, overId: string, pos: 'before' | 'after'): T[] => {
    const dragged = list.find(i => i.id === dragId);
    if (!dragged) return list;
    const without = list.filter(i => i.id !== dragId);
    const overIdx = without.findIndex(i => i.id === overId);
    if (overIdx === -1) return list;
    const insertAt = pos === 'after' ? overIdx + 1 : overIdx;
    return [...without.slice(0, insertAt), dragged, ...without.slice(insertAt)];
  }, []);

  // Note handlers
  const createNote = (folderId?: string) => {
    setNewNoteTitle('');
    setNewNoteFolderId(folderId);
    setShowNewNote(true);
  };

  const confirmCreateNote = async () => {
    if (!subjectId) {
      toast.error('A cadeira ainda não foi carregada.');
      return;
    }
    const title = newNoteTitle.trim() || 'Nova nota';
    try {
      setShowNewNote(false);
      toast.loading('A criar nota...', { id: 'create-note' });
      const content = [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }];
      const created = await createNoteMutation.mutateAsync({
        subject_id: subjectId,
        folder_id: newNoteFolderId || null,
        title,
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

  const importHtmlNote = useCallback((id: string, html: string) => {
    setNotes(prev => prev.map(n => n.id === id
      ? { ...n, content: { html }, content_type: 'html' }
      : n
    ));
    updateNoteMutation.mutate({ id, updates: { content: { html }, content_type: 'html' } });
  }, [updateNoteMutation]);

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

  const deleteNote = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    // setTimeout(200) defers the AlertDialog open until after the DropdownMenu has
    // finished its close animation — avoids Radix UI focus-management conflicts.
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Mover para o lixo',
        description: 'A nota será movida para o lixo. Podes restaurá-la nos próximos 15 dias.',
        confirmLabel: 'Mover para o lixo',
        destructive: true,
      });
      if (!confirmed) return;

      // Snapshot for rollback on error
      const snapshot = notes.find(n => n.id === id);

      setNotes(prev => {
        const remaining = prev.filter(n => n.id !== id);
        if (selectedId === id) {
          setSelectedId(remaining.length > 0 ? remaining[0].id : '');
        }
        return remaining;
      });

      deleteNoteMutation.mutate(id, {
        onSuccess: () => {
          toast.success('Nota movida para o lixo');
        },
        onError: (error) => {
          logger.error('Erro ao eliminar nota', error);
          toast.error('Erro ao eliminar nota. Tenta novamente.');
          // Rollback
          if (snapshot) {
            setNotes(prev => [...prev, snapshot]);
          }
        },
      });
    }, 200);
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const toggleResourceFolder = useCallback((id: string) => {
    setExpandedResourceFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Debounced persistence of expanded folder state to avoid blocking the UI on every toggle
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedFolders-${subjectId}`, JSON.stringify([...expandedFolders]));
    }, 400);
    return () => clearTimeout(timer);
  }, [expandedFolders, subjectId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedResourceFolders-${subjectId}`, JSON.stringify([...expandedResourceFolders]));
    }, 400);
    return () => clearTimeout(timer);
  }, [expandedResourceFolders, subjectId]);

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

  const startRenameFile = (fileId: string, currentName: string) => {
    setRenameFileId(fileId);
    setRenameFileName(currentName);
  };

  const confirmRenameFile = async () => {
    if (!renameFileId || !renameFileName.trim()) return;
    try {
      await renameResourceFileMutation.mutateAsync({ id: renameFileId, name: renameFileName.trim(), subjectId: subjectId || '' });
      toast.success('Ficheiro renomeado');
    } catch {
      toast.error('Erro ao renomear ficheiro');
    }
    setRenameFileId(null);
    setRenameFileName('');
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
    }, 200);
  };

  // Keep refs current so the keydown listener always calls the latest closures
  deleteNoteRef.current = deleteNote;
  deleteFolderRef.current = deleteFolder;
  selectedIdRef.current = selectedId;

  const selectNote = useCallback((id: string) => {
    setSelectedId(id);
    focusedFolderIdRef.current = null; // note click clears folder priority
  }, []);

  const handleFolderFocus = useCallback((id: string) => {
    focusedFolderIdRef.current = id;
  }, []);

  const handleRestoreNote = (note: { id: string; title: string }) => {
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Restaurar nota',
        description: `"${note.title}" será movida de volta para as notas.`,
        confirmLabel: 'Restaurar',
      });
      if (!confirmed) return;
      restoreNoteMutation.mutate({ id: note.id, subjectId: subjectId || '' });
    }, 50);
  };

  const handlePermanentDeleteNote = (note: { id: string; title: string }) => {
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Apagar definitivamente',
        description: `"${note.title}" será apagada para sempre. Esta ação não pode ser revertida.`,
        confirmLabel: 'Apagar definitivamente',
        destructive: true,
      });
      if (!confirmed) return;
      permanentDeleteNoteMutation.mutate({ id: note.id, subjectId: subjectId || '' });
    }, 50);
  };

  const handleRestoreFile = (file: { id: string; name: string }) => {
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Restaurar ficheiro',
        description: `"${file.name}" será movido de volta para os recursos.`,
        confirmLabel: 'Restaurar',
      });
      if (!confirmed) return;
      restoreFileMutation.mutate({ id: file.id, subjectId: subjectId || '' });
    }, 50);
  };

  const handlePermanentDeleteFile = (file: { id: string; name: string }) => {
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Apagar definitivamente',
        description: `"${file.name}" será apagado para sempre. Esta ação não pode ser revertida.`,
        confirmLabel: 'Apagar definitivamente',
        destructive: true,
      });
      if (!confirmed) return;
      permanentDeleteFileMutation.mutate({ id: file.id, subjectId: subjectId || '' });
    }, 50);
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
  const deleteResourceFolder = (folderId: string) => {
    if (!subjectId) return;
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Eliminar pasta',
        description: 'Tens a certeza que queres eliminar esta pasta e todo o seu conteúdo? Esta ação não pode ser revertida.',
        confirmLabel: 'Eliminar',
        destructive: true,
      });
      if (!confirmed) return;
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
    }, 200);
  };

  const deleteResourceFile = (fileId: string, _parentFolderId: string | null) => {
    if (!subjectId) return;
    setTimeout(async () => {
      const confirmed = await confirm({
        title: 'Eliminar ficheiro',
        description: 'Tens a certeza que queres eliminar este ficheiro? Esta ação não pode ser revertida.',
        confirmLabel: 'Eliminar',
        destructive: true,
      });
      if (!confirmed) return;
      try {
        await deleteResourceFileMutation.mutateAsync({ id: fileId, subjectId });
        if (selectedResource && selectedResource.id === fileId) setSelectedResource(null);
        toast.success('Ficheiro eliminado');
      } catch {
        toast.error('Erro ao eliminar ficheiro');
      }
    }, 200);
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
      setNewResourceFolderColor('default');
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
    if (!colorId || colorId.startsWith('#')) return 'text-muted-foreground';
    const found = FOLDER_COLORS.find(c => c.id === colorId);
    return found ? found.color : 'text-muted-foreground';
  };

  // Error state
  if (!subjectLoading && !subject && subjectId) {
    return (
      <div className="h-screen bg-background flex overflow-hidden">
        <div className="flex-1 flex flex-col items-center justify-center">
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

  // Notes sidebar content rendered inside AppSidebar
  const notesSidebarContent = (
    <div className="flex flex-col h-full min-h-0">
      {/* Tab switcher — action icons live inline on the right */}
      <div className="h-11 flex items-stretch px-2 border-b border-border/40 bg-card shrink-0">
        <button
          onClick={() => setActiveTab('notas')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 px-2 text-[14px] font-semibold relative transition-colors duration-150",
            activeTab === 'notas'
              ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
              : "text-foreground/40 hover:text-foreground/65"
          )}
        >
          Notas
        </button>
        <button
          onClick={() => setActiveTab('recursos')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 px-2 text-[14px] font-semibold relative transition-colors duration-150",
            activeTab === 'recursos'
              ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
              : "text-foreground/40 hover:text-foreground/65"
          )}
        >
          Recursos
        </button>

      </div>

      {/* Notes / folders tree */}
      {activeTab === 'notas' && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden pt-3 pb-1 px-2 notion-sidebar-list">
          {(notesLoading || subjectLoading || foldersLoading) ? (
            <div className="space-y-0.5 px-1 py-1">
              {[1,2,3,4].map(i => <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />)}
            </div>
          ) : (
            <div className="modern-notes-appear">
              {folderTree.length === 0 && notes.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
                  <FileText className="h-10 w-10 text-foreground/30 mb-3" />
                  <p className="text-sm text-foreground/50 mb-3">Nenhuma nota ainda</p>
                  {!isReadMode && (
                    <button onClick={() => createNote()} className="notion-item justify-center text-foreground/55 hover:text-foreground">
                      <Plus className="h-3.5 w-3.5 mr-1" /><span className="text-sm">Nova nota</span>
                    </button>
                  )}
                </div>
              )}
              {notes.filter(n => n.isPinned && !n.folder_id && (!searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase()))).map(n => (
                <NoteItem key={n.id} note={n} isSelected={selectedId === n.id} onSelect={() => selectNote(n.id)} onTogglePin={e => togglePin(n.id, e)} onDelete={e => deleteNote(n.id, e)} onRename={() => startRenameNote(n.id, n.title)} isReadMode={isReadMode} />
              ))}
              {displayFolders.map(folder => (
                <div
                  key={folder.id}
                  onDragOver={e => {
                    if (!e.dataTransfer.types.includes('application/folder-id')) return;
                    e.preventDefault(); e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setDropTarget(folder.id, e.clientY < rect.top + rect.height / 2 ? 'before' : 'after');
                  }}
                  onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null); }}
                  onDrop={e => {
                    if (!e.dataTransfer.types.includes('application/folder-id')) return;
                    e.preventDefault(); e.stopPropagation();
                    const dragId = e.dataTransfer.getData('application/folder-id');
                    if (dragId && dragId !== folder.id) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      setLocalFolderOrder(reorderById(displayFolders, dragId, folder.id, pos).map(f => f.id));
                    }
                    setDropTarget(null);
                  }}
                >
                  {sidebarDropTarget?.id === folder.id && sidebarDropTarget.pos === 'before' && <div className="sidebar-drop-indicator" />}
                  <FolderItem
                    folder={folder}
                    expanded={expandedFolders.has(folder.id)}
                    onToggle={() => toggleFolder(folder.id)}
                    selectedNoteId={selectedId}
                    onNoteSelect={selectNote}
                    onTogglePin={togglePin}
                    onDeleteNote={deleteNote}
                    onRenameNote={startRenameNote}
                    onCreateNote={() => createNote(folder.id)}
                    onCreateSubfolder={() => { setNewFolderParentId(folder.id); setShowNewFolder(true); }}
                    onRenameFolder={() => startRenameFolder(folder.id, folder.name)}
                    onDeleteFolder={() => deleteFolder(folder.id)}
                    isReadMode={isReadMode}
                    getFolderIcon={getFolderIcon}
                    getFolderColor={getFolderColor}
                    expandedFolders={expandedFolders}
                    toggleFolder={toggleFolder}
                    onMoveNote={handleMoveNote}
                    searchQuery={searchQuery}
                    onFolderFocus={handleFolderFocus}
                  />
                  {sidebarDropTarget?.id === folder.id && sidebarDropTarget.pos === 'after' && <div className="sidebar-drop-indicator" />}
                </div>
              ))}
              <div
                onDragOver={e => { if (e.dataTransfer.types.includes('application/note-id')) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } }}
                onDrop={e => { e.preventDefault(); const noteId = e.dataTransfer.getData('application/note-id'); const src = e.dataTransfer.getData('application/note-folder'); if (noteId && src) handleMoveNote(noteId, null); }}
              >
                {displayRootNotes.map(n => (
                  <div
                    key={n.id}
                    onDragOver={e => {
                      if (!e.dataTransfer.types.includes('application/note-id')) return;
                      e.preventDefault(); e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setDropTarget(n.id, e.clientY < rect.top + rect.height / 2 ? 'before' : 'after');
                    }}
                    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null); }}
                    onDrop={e => {
                      const noteId = e.dataTransfer.getData('application/note-id');
                      const srcFolder = e.dataTransfer.getData('application/note-folder');
                      if (noteId && noteId !== n.id && srcFolder === '') {
                        e.preventDefault(); e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                        setLocalRootNoteOrder(reorderById(displayRootNotes, noteId, n.id, pos).map(x => x.id));
                        setDropTarget(null);
                      }
                    }}
                  >
                    {sidebarDropTarget?.id === n.id && sidebarDropTarget.pos === 'before' && <div className="sidebar-drop-indicator" />}
                    <NoteItem note={n} isSelected={selectedId === n.id} onSelect={() => selectNote(n.id)} onTogglePin={e => togglePin(n.id, e)} onDelete={e => deleteNote(n.id, e)} onRename={() => startRenameNote(n.id, n.title)} isReadMode={isReadMode} />
                    {sidebarDropTarget?.id === n.id && sidebarDropTarget.pos === 'after' && <div className="sidebar-drop-indicator" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search + upload (recursos only) */}
      {activeTab === 'recursos' && (
        <div className="flex items-center gap-1 px-2 h-11 border-b border-border/30 shrink-0">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-foreground/25 pointer-events-none" />
            <Input
              placeholder="Pesquisar..."
              className="pl-6 h-7 text-[13px] border-0 bg-transparent focus:bg-foreground/[0.04] focus:ring-0 rounded-[3px] placeholder:text-foreground/25 transition-colors duration-100"
              value={resourceSearchQuery}
              onChange={e => setResourceSearchQuery(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="notion-action-btn w-6 h-6 shrink-0 !text-foreground/70 !bg-foreground/[0.06] hover:!bg-foreground/[0.1]">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => { setShowMultiUpload(true); setUploadTargetFolder(null); }}>
                <Upload className="mr-2 h-3.5 w-3.5" />
                Carregar ficheiros
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setNewResourceFolderParentId(null); setShowNewResourceFolder(true); }}>
                <FolderPlus className="mr-2 h-3.5 w-3.5" />
                Nova pasta
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Resource folders tree */}
      {activeTab === 'recursos' && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-1 px-2 notion-sidebar-list">
          {resourcesLoading ? (
            <div className="space-y-0.5 px-1 py-1">
              {[1, 2, 3].map(i => <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />)}
            </div>
          ) : (
            <div className="modern-notes-appear">
              {filteredResourceFolders.length === 0 && filteredRootResources.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
                  <Upload className="h-10 w-10 text-foreground/30 mb-3" />
                  <p className="text-sm text-foreground/50 mb-3">Nenhum recurso ainda</p>
                  <button onClick={() => { setShowMultiUpload(true); setUploadTargetFolder(null); }} className="notion-item justify-center text-foreground/55 hover:text-foreground">
                    <Plus className="h-3.5 w-3.5 mr-1" /><span className="text-sm">Carregar ficheiro</span>
                  </button>
                </div>
              )}
              {displayResourceFolders.map(folder => (
                <div
                  key={folder.id}
                  onDragOver={e => {
                    if (!e.dataTransfer.types.includes('application/resource-folder-id')) return;
                    e.preventDefault(); e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setDropTarget(folder.id, e.clientY < rect.top + rect.height / 2 ? 'before' : 'after');
                  }}
                  onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null); }}
                  onDrop={e => {
                    if (!e.dataTransfer.types.includes('application/resource-folder-id')) return;
                    e.preventDefault(); e.stopPropagation();
                    const dragId = e.dataTransfer.getData('application/resource-folder-id');
                    if (dragId && dragId !== folder.id) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      setLocalResourceFolderOrder(reorderById(displayResourceFolders, dragId, folder.id, pos).map(f => f.id));
                    }
                    setDropTarget(null);
                  }}
                >
                  {sidebarDropTarget?.id === folder.id && sidebarDropTarget.pos === 'before' && <div className="sidebar-drop-indicator" />}
                  <ResourceFolderItem
                    folder={folder}
                    expanded={expandedResourceFolders.has(folder.id)}
                    onToggle={() => toggleResourceFolder(folder.id)}
                    selectedResourceUrl={selectedResource?.url}
                    onResourceSelect={setSelectedResource}
                    onUpload={(folderId) => { setUploadTargetFolder(folderId); setShowMultiUpload(true); }}
                    onCreateSubfolder={(parentId) => { setNewResourceFolderParentId(parentId); setShowNewResourceFolder(true); }}
                    onDeleteFolder={deleteResourceFolder}
                    onDeleteFile={deleteResourceFile}
                    onRenameFile={startRenameFile}
                    getFolderIcon={getFolderIcon}
                    getFolderColor={getFolderColor}
                    expandedFolders={expandedResourceFolders}
                    toggleFolder={toggleResourceFolder}
                    onMoveFile={handleMoveResourceFile}
                  />
                  {sidebarDropTarget?.id === folder.id && sidebarDropTarget.pos === 'after' && <div className="sidebar-drop-indicator" />}
                </div>
              ))}
              {filteredRootResources.map(file => (
                <div
                  key={file.id}
                  className={cn("notion-item notion-item--note cursor-grab active:cursor-grabbing", selectedResource?.id === file.id && "notion-item--selected")}
                  onClick={() => setSelectedResource(file)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/resource-file-id', file.id);
                    e.dataTransfer.setData('application/resource-file-folder', '');
                    e.dataTransfer.effectAllowed = 'move';
                    (e.currentTarget as HTMLElement).classList.add('opacity-50');
                  }}
                  onDragEnd={(e) => { (e.currentTarget as HTMLElement).classList.remove('opacity-50'); }}
                >
                  <File className="notion-item-icon" />
                  <span className="notion-item-title">{file.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trash panel */}
      {activeTab === 'lixo' && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-2 px-2 notion-sidebar-list">
          {trashedNotes.length === 0 && trashedFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
              <Trash2 className="h-12 w-12 text-foreground/35 mb-3" />
              <p className="text-base font-medium text-foreground/60">Lixo vazio</p>
              <p className="text-sm text-foreground/45 mt-1">Itens apagados ficam aqui por 15 dias</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {trashedNotes.map(note => (
                <div
                  key={note.id}
                  className={cn(
                    "notion-item group cursor-pointer",
                    previewTrashNote?.id === note.id && "notion-item--selected"
                  )}
                  onClick={() => setPreviewTrashNote(note)}
                >
                  <File className="notion-item-icon opacity-60" />
                  <span className="notion-item-title opacity-75 flex-1 truncate">{note.title}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRestoreNote(note); }}
                    title="Restaurar"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-primary hover:bg-primary/10 transition-all shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePermanentDeleteNote(note); }}
                    title="Apagar definitivamente"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive hover:bg-destructive/10 transition-all shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {trashedFiles.map(file => (
                <div key={file.id} className="notion-item group">
                  <File className="notion-item-icon opacity-60" />
                  <span className="notion-item-title opacity-75 flex-1 truncate">{file.name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRestoreFile(file); }}
                    title="Restaurar"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-primary hover:bg-primary/10 transition-all shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePermanentDeleteFile(file); }}
                    title="Apagar definitivamente"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive hover:bg-destructive/10 transition-all shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notion-style bottom action bar — only on Notas tab */}
      {activeTab === 'notas' && !isReadMode && (
        <div className="shrink-0 border-t border-border/30">
          {/* Sliding menu panel — expands upward with ruler effect */}
          <div
            className="overflow-hidden transition-all duration-200 ease-out"
            style={{ maxHeight: showAddMenu ? '80px' : '0px', opacity: showAddMenu ? 1 : 0 }}
          >
            <div className="border-b border-border/20">
              <button
                onClick={() => { createNote(); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Nova nota</span>
              </button>
              <button
                onClick={() => { setNewFolderParentId(null); setShowNewFolder(true); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FolderPlus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Nova pasta</span>
              </button>
            </div>
          </div>
          {/* Action row */}
          <div className="flex items-center">
            <button
              onClick={() => setShowAddMenu(v => !v)}
              className="flex-1 flex items-center gap-2 px-4 py-2.5 text-[14px] text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
            >
              <Plus className={cn("h-3.5 w-3.5 shrink-0 transition-transform duration-200", showAddMenu && "rotate-45")} />
              <span>Adicionar</span>
            </button>
            <div className="w-px h-4 bg-border/40 mx-0.5" />
            <button
              onClick={() => setShowAiDialog(true)}
              title="Gerar nota com IA"
              className="flex items-center justify-center w-10 h-10 text-muted-foreground/50 hover:text-primary hover:bg-primary/[0.06] transition-colors"
            >
              <WandSparkles className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom bar: Trash + Settings */}
      <div className="shrink-0 border-t border-border/40 flex flex-col px-2 py-1.5 gap-0.5">
        <button
          onClick={() => setActiveTab(activeTab === 'lixo' ? 'notas' : 'lixo')}
          title="Apagados"
          className={cn(
            "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[16px] font-medium transition-colors duration-150 relative",
            activeTab === 'lixo'
              ? "text-foreground bg-foreground/[0.07]"
              : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.05]"
          )}
        >
          <Trash2 className="h-[18px] w-[18px] shrink-0" />
          <span>Apagados</span>
          {(trashedNotes.length + trashedFiles.length) > 0 && (
            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-destructive/60" />
          )}
        </button>

      </div>
    </div>
  );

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
        navContent={notesSidebarContent}
        onBack={() => navigate('/cadeiras')}
      />
      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{ marginLeft: isMobile ? 0 : sidebarWidth }}
      >
        {/* Top bar — subject name + right-side actions only */}
        <div className="relative h-16 px-4 md:px-6 flex items-center justify-end border-b border-border shrink-0 bg-card">
          <h1 className="absolute inset-0 flex items-center justify-center text-base md:text-lg font-semibold text-foreground pointer-events-none px-4 truncate">
            {subject?.name || 'Cadeira'}
          </h1>
          <div className="flex items-center gap-2 z-10">
            {isSaving && (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="text-xs">A guardar...</span>
              </div>
            )}
            {activeTab === 'avaliacoes' && (
              <Button size="sm" variant="outline" onClick={() => gradesTabRef.current?.openNewGrade()} className="h-8 px-3 text-xs">
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Nova
              </Button>
            )}
          </div>
        </div>

        {/* Content area — all tabs kept mounted, animated with opacity + translate */}
        <div className="relative flex-1 min-h-0 overflow-hidden w-full">
          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeTab === 'notas'
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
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
              onImportHtml={importHtmlNote}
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
              activeTab={activeTab}
              onTabChange={setActiveTab}
              hideSidebar
              onGenerateWithAi={() => setShowAiDialog(true)}
            />
          </div>

          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeTab === 'recursos'
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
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
              onRenameFile={startRenameFile}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              onMoveFile={handleMoveResourceFile}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              hideSidebar
              subjectId={subjectId}
            />
          </div>

          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeTab === 'avaliacoes'
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
            <GradesTab ref={gradesTabRef} subjectId={subjectId || ''} />
          </div>

          <div className={cn(
            "absolute inset-0 flex flex-col bg-muted/30 transition-[opacity,transform] duration-200 ease-out",
            activeTab === 'lixo'
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
            {previewTrashNote ? (
              <>
                {/* Thin header */}
                <div className="shrink-0 h-11 flex items-center px-6 border-b border-border/40 bg-card gap-2">
                  <File className="h-4 w-4 text-muted-foreground/50 shrink-0" />
                  <span className="text-sm font-medium text-muted-foreground/70 flex-1 truncate">{previewTrashNote.title || 'Sem título'}</span>
                  <span className="text-xs text-muted-foreground/40 shrink-0">Pré-visualização (só leitura)</span>
                </div>
                <div className="flex-1 overflow-y-auto px-[7.5%] py-6">
                  <div className="w-full bg-background rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.06),0_6px_24px_rgba(0,0,0,0.08)] min-h-full pb-20 overflow-hidden opacity-80">
                    <SimpleEditor
                      key={previewTrashNote.id}
                      content={previewTrashNote.content}
                      readOnly
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground/40">
                <File className="h-8 w-8" />
                <p className="text-sm">Seleciona uma nota para pré-visualizar</p>
              </div>
            )}
          </div>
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

      {/* New note dialog */}
      <Dialog open={showNewNote} onOpenChange={setShowNewNote}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova nota</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex flex-col gap-2">
              <Label>Nome da nota</Label>
              <Input
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="Ex: Aula 1, Resumo, Exercícios"
                onKeyDown={(e) => e.key === 'Enter' && confirmCreateNote()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowNewNote(false)}>Cancelar</Button>
              <Button onClick={confirmCreateNote}>Criar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New notes folder dialog */}
      <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova pasta {newFolderParentId && '(subpasta)'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex flex-col gap-2">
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
            <DialogTitle>Nova pasta {newResourceFolderParentId && '(subpasta)'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex flex-col gap-2">
              <Label>Nome da pasta</Label>
              <Input
                value={newResourceFolderName}
                onChange={(e) => setNewResourceFolderName(e.target.value)}
                placeholder="Ex: Slides, Exercícios, Exames"
                onKeyDown={(e) => e.key === 'Enter' && createResourceFolder()}
                autoFocus
              />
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

      {/* Rename file dialog */}
      <Dialog open={!!renameFileId} onOpenChange={(open) => !open && setRenameFileId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renomear ficheiro</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Novo nome</Label>
              <Input
                value={renameFileName}
                onChange={(e) => setRenameFileName(e.target.value)}
                placeholder="Nome do ficheiro"
                onKeyDown={(e) => e.key === 'Enter' && confirmRenameFile()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setRenameFileId(null)}>Cancelar</Button>
              <Button onClick={confirmRenameFile}>Guardar</Button>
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
      {confirmDialogJsx}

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

      {/* AI Note Generator Dialog */}
      {subjectId && (
        <AiNoteGeneratorDialog
          open={showAiDialog}
          onOpenChange={setShowAiDialog}
          subjectId={subjectId}
          resources={allResourceFiles}
          onNoteCreated={(noteId) => {
            setSelectedId(noteId);
            setActiveTab('notas');
          }}
        />
      )}
    </div>
  );
}
