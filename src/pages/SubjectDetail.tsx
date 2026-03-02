import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
// Tabs replaced with custom underline-style buttons
import type { Json } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { Plus, ArrowLeft, Folder, FolderOpen, Loader2, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star, FileText, FolderPlus, Search, Sparkles, Upload, File, FileImage, Trash2, RotateCcw, X, ChevronRight, MoreHorizontal, Edit } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject, useSubjectBySlug } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent, useTrashedNotes, useRestoreNote, usePermanentDeleteNote } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder } from '@/hooks/use-folders';
import { cn } from '@/lib/utils';
import { seedDemoDataForSubject } from '@/utils/seed-demo-data';
import { toast } from 'sonner';
import { MultiFileUpload } from '@/components/upload/MultiFileUpload';
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from '@/components/layout/AppSidebar';
import { NoteItem } from '@/components/subjects/NoteItem';
import { FolderItem } from '@/components/subjects/FolderItem';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { NotesTab } from '@/components/subjects/NotesTab';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
import { logger } from '@/lib/logger';
import type { Note } from '@/types/subjects';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { ResourcesTab, ResourceItem } from '@/components/subjects/ResourcesTab';
import { useResourceFiles, useCreateResourceFiles, useDeleteResourceFile, useRenameResourceFile, useReorderResourceFiles, useResourceFolders, useCreateResourceFolder, useDeleteResourceFolder, useMoveResourceFileToFolder } from '@/hooks/use-resource-folders';
import type { ResourceFile, ResourceFolder } from '@/services/resource-folders.service';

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
  parent_id?: string | null;
};

function getResourceIcon(type: string) {
  switch (type) {
    case 'jpg': case 'jpeg': case 'png': case 'gif': case 'webp': case 'svg':
      return <FileImage className="notion-item-icon" />;
    default:
      return <FileText className="notion-item-icon" />;
  }
}

export default function SubjectDetail() {
  const navigate = useNavigate();

  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  // Support both slug and UUID in the URL (UUID used before migration is applied)
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(slug || '');
  const { data: subjectBySlug, isLoading: slugLoading } = useSubjectBySlug(isUuid ? '' : (slug || ''));
  const { data: subjectById, isLoading: idLoading } = useSubject(isUuid ? (slug || '') : '');
  const subject = subjectBySlug ?? subjectById;
  const subjectLoading = isUuid ? idLoading : slugLoading;
  const subjectId = subject?.id;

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
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`expandedNotes-${subjectId}`);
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
  const [isSaving, setIsSaving] = useState(false);

  // Refs for Delete keyboard shortcut
  const selectedIdRef = useRef(selectedId);     // always tracks current selectedId
  const focusedFolderIdRef = useRef<string | null>(null); // set when user clicks a folder row
  const deleteNoteRef = useRef<(id: string, e?: React.MouseEvent) => void>(() => {});
  const deleteFolderRef = useRef<(id: string) => void>(() => {});
  const htmlImportInputRef = useRef<HTMLInputElement>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState<'notas' | 'recursos' | 'lixo'>(() => {
    const saved = localStorage.getItem(`subject-tab-${subjectId}`);
    if (saved === 'recursos' || saved === 'lixo') return saved;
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
    const TABS = ['notas', 'recursos'] as const;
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

  // Confirm dialog
  const { confirm, confirmDialogJsx } = useConfirmDialog();


  const { data: trashedNotes = [] } = useTrashedNotes(subjectId || '');
  const [previewTrashNote, setPreviewTrashNote] = useState<Note | null>(null);
  const restoreNoteMutation = useRestoreNote();
  const permanentDeleteNoteMutation = usePermanentDeleteNote();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddResourceMenu, setShowAddResourceMenu] = useState(false);

  // Resources state
  const { data: resourceFiles = [], isLoading: resourcesLoading } = useResourceFiles(subjectId || '');
  const createResourceFiles = useCreateResourceFiles();
  const deleteResourceFile = useDeleteResourceFile();
  const renameResourceFile = useRenameResourceFile();
  const reorderResourceFiles = useReorderResourceFiles();
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(() => {
    return localStorage.getItem(`selectedResource-${subjectId}`) || null;
  });
  const [showResourceUpload, setShowResourceUpload] = useState(false);
  const [renamingResourceId, setRenamingResourceId] = useState<string | null>(null);
  const [resourceRenameValue, setResourceRenameValue] = useState('');
  const [resourceDragOverId, setResourceDragOverId] = useState<string | null>(null);
  const [resourceDragPosition, setResourceDragPosition] = useState<'above' | 'below'>('below');
  const resourceDraggingRef = useRef<string | null>(null);

  // Resource folders
  const { data: resourceFolders = [] } = useResourceFolders(subjectId || '');
  const createResourceFolder = useCreateResourceFolder();
  const deleteResourceFolderMutation = useDeleteResourceFolder();
  const moveResourceFileToFolder = useMoveResourceFileToFolder();
  const [showNewResourceFolder, setShowNewResourceFolder] = useState(false);
  const [newResourceFolderName, setNewResourceFolderName] = useState('');
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(new Set());
  const [folderDragOverId, setFolderDragOverId] = useState<string | null>(null);

  const handleResourceUploadComplete = async (uploaded: { name: string; url: string; type: string }[]) => {
    try {
      await createResourceFiles.mutateAsync({
        subjectId: subjectId || '',
        files: uploaded.map(f => ({ subject_id: subjectId || '', name: f.name, url: f.url, file_type: f.type })),
      });
      setShowResourceUpload(false);
    } catch {
      toast.error('Erro ao guardar ficheiros.');
    }
  };
  const handleResourceDelete = async (file: ResourceFile) => {
    const ok = await confirm({
      title: 'Apagar ficheiro',
      description: `Tens a certeza que queres apagar "${file.name}"? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!ok) return;
    try {
      if (selectedResourceId === file.id) setSelectedResourceId(null);
      await deleteResourceFile.mutateAsync({ id: file.id, subjectId: subjectId || '' });
      toast.success('Ficheiro apagado.');
    } catch {
      toast.error('Erro ao apagar ficheiro.');
    }
  };

  const handleResourceRename = async (id: string, name: string) => {
    try {
      await renameResourceFile.mutateAsync({ id, name, subjectId: subjectId || '' });
    } catch {
      toast.error('Erro ao renomear ficheiro.');
    }
  };

  const handleResourceReorder = (reordered: ResourceFile[]) => {
    reorderResourceFiles.mutate({
      updates: reordered.map(f => ({ id: f.id, position: f.position })),
      subjectId: subjectId || '',
    });
  };

  const handleCreateResourceFolder = async () => {
    const name = newResourceFolderName.trim();
    if (!name) return;
    try {
      await createResourceFolder.mutateAsync({ subjectId: subjectId || '', name });
      setNewResourceFolderName('');
      setShowNewResourceFolder(false);
      toast.success('Pasta criada.');
    } catch {
      toast.error('Erro ao criar pasta.');
    }
  };

  const handleDeleteResourceFolder = async (folder: ResourceFolder) => {
    const ok = await confirm({
      title: 'Apagar pasta',
      description: `Apagar "${folder.name}"? Os ficheiros dentro serão movidos para a raiz.`,
      confirmLabel: 'Apagar',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteResourceFolderMutation.mutateAsync({ id: folder.id, subjectId: subjectId || '' });
      toast.success('Pasta apagada.');
    } catch {
      toast.error('Erro ao apagar pasta.');
    }
  };

  const handleMoveResourceFileToFolder = async (fileId: string, folderId: string | null) => {
    try {
      await moveResourceFileToFolder.mutateAsync({ fileId, folderId, subjectId: subjectId || '' });
    } catch {
      toast.error('Erro ao mover ficheiro.');
    }
  };

  const toggleResourceFolder = (id: string) => {
    setExpandedResourceFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // Drag-to-reorder (local session order — persists within the tab)
  const [localFolderOrder, setLocalFolderOrder] = useState<string[] | null>(null);
  const [localRootNoteOrder, setLocalRootNoteOrder] = useState<string[] | null>(null);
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

  // Persist selected resource
  useEffect(() => {
    if (!subjectId) return;
    if (selectedResourceId) localStorage.setItem(`selectedResource-${subjectId}`, selectedResourceId);
    else localStorage.removeItem(`selectedResource-${subjectId}`);
  }, [selectedResourceId, subjectId]);

  // Clear saved resource if the file no longer exists (deleted in a previous session)
  useEffect(() => {
    if (!selectedResourceId || resourceFiles.length === 0) return;
    if (!resourceFiles.some(f => f.id === selectedResourceId)) setSelectedResourceId(null);
  }, [resourceFiles, selectedResourceId]);

  // Persist states
  useEffect(() => {
    localStorage.setItem(`subject-tab-${subjectId}`, activeTab);
  }, [activeTab, subjectId]);

  useEffect(() => {
    if (!remoteNotes || remoteNotes.length === 0) return;
    const mapped: LocalNote[] = remoteNotes.map(n => ({
      id: n.id,
      title: n.title,
      content: n.content,
      content_type: n.content_type,
      isPinned: n.is_favorite ?? false,
      folder_id: n.folder_id || undefined,
      parent_id: n.parent_id ?? null,
    }));
    setNotes(mapped);
    // Don't auto-select first note - show gallery view instead
  }, [remoteNotes]);

  const selectedNote = useMemo(() => {
    return notes.find(n => n.id === selectedId) || null;
  }, [notes, selectedId]);

  // Derived display arrays respecting local drag-to-reorder order
  const displayFolders = useMemo(() =>
    localFolderOrder
      ? localFolderOrder.map(id => folderTree.find(f => f.id === id)).filter((f): f is typeof folderTree[0] => !!f)
      : folderTree,
  [localFolderOrder, folderTree]);

  const displayRootNotes = useMemo(() => {
    // Root notes: no folder, not pinned, no parent (sub-pages are excluded — shown under their parent)
    const base = notes.filter(n => !n.isPinned && !n.folder_id && !n.parent_id && (!searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())));
    return localRootNoteOrder
      ? localRootNoteOrder.map(id => base.find(n => n.id === id)).filter((n): n is typeof base[0] => !!n)
      : base;
  }, [localRootNoteOrder, notes, searchQuery]);

  // Map parentId → direct child notes (sub-pages)
  const childNotesByParent = useMemo(() => {
    const map = new Map<string, LocalNote[]>();
    notes.forEach(n => {
      if (n.parent_id && !n.folder_id) {
        if (!map.has(n.parent_id)) map.set(n.parent_id, []);
        map.get(n.parent_id)!.push(n);
      }
    });
    return map;
  }, [notes]);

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
        content_type: 'tiptap',
        is_favorite: false,
      });
      setSelectedId(created.id);
      toast.success('Nota criada!', { id: 'create-note' });
    } catch (error) {
      logger.error('Erro ao criar nota', error);
      toast.error('Erro ao criar nota', { id: 'create-note' });
    }
  };

  const handleImportHtmlFile = async (html: string) => {
    if (!subjectId) return;
    try {
      toast.loading('A importar HTML...', { id: 'import-html' });
      const created = await createNoteMutation.mutateAsync({
        subject_id: subjectId,
        folder_id: null,
        title: 'Nota importada',
        content: { html } as Json,
        content_type: 'html',
        is_favorite: false,
      });
      setSelectedId(created.id);
      toast.success('HTML importado!', { id: 'import-html' });
    } catch {
      toast.error('Erro ao importar HTML.', { id: 'import-html' });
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

  const toggleNoteExpand = useCallback((noteId: string) => {
    setExpandedNotes(prev => {
      const next = new Set(prev);
      if (next.has(noteId)) next.delete(noteId);
      else next.add(noteId);
      return next;
    });
  }, []);

  const createSubPage = useCallback(async (parentId: string) => {
    if (!subjectId) return;
    try {
      toast.loading('A criar sub-página...', { id: 'create-subpage' });
      const content = [{ type: 'paragraph', content: [{ type: 'text', text: '' }] }];
      const created = await createNoteMutation.mutateAsync({
        subject_id: subjectId,
        folder_id: null,
        parent_id: parentId,
        title: 'Nova página',
        content: content as Json,
        is_favorite: false,
      } as Parameters<typeof createNoteMutation.mutateAsync>[0]);
      setExpandedNotes(prev => new Set([...prev, parentId]));
      setSelectedId(created.id);
      toast.success('Sub-página criada!', { id: 'create-subpage' });
    } catch (error) {
      toast.error('Erro ao criar sub-página', { id: 'create-subpage' });
    }
  }, [subjectId, createNoteMutation]);

  // Debounced persistence of expanded folder state to avoid blocking the UI on every toggle
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedFolders-${subjectId}`, JSON.stringify([...expandedFolders]));
    }, 400);
    return () => clearTimeout(timer);
  }, [expandedFolders, subjectId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedNotes-${subjectId}`, JSON.stringify([...expandedNotes]));
    }, 400);
    return () => clearTimeout(timer);
  }, [expandedNotes, subjectId]);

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

  // Recursive note render: NoteItem + sub-pages tree
  const renderSidebarNote = (n: LocalNote, depth = 0): React.ReactNode => {
    const children = childNotesByParent.get(n.id) ?? [];
    const isExpanded = expandedNotes.has(n.id);
    const noteJsx = (
      <NoteItem
        note={n}
        isSelected={selectedId === n.id}
        onSelect={() => selectNote(n.id)}
        onTogglePin={e => togglePin(n.id, e)}
        onDelete={e => deleteNote(n.id, e)}
        onRename={() => startRenameNote(n.id, n.title)}
        hasChildren={children.length > 0}
        isExpanded={isExpanded}
        onToggleExpand={() => toggleNoteExpand(n.id)}
        onCreateSubPage={() => createSubPage(n.id)}
        isReadMode={isReadMode}
      />
    );
    return (
      <div key={n.id} style={depth > 0 ? { paddingLeft: `${depth * 14}px` } : undefined}>
        {depth === 0 ? (
          <div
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
            {noteJsx}
            {sidebarDropTarget?.id === n.id && sidebarDropTarget.pos === 'after' && <div className="sidebar-drop-indicator" />}
          </div>
        ) : noteJsx}
        {isExpanded && children.map(child => renderSidebarNote(child, depth + 1))}
      </div>
    );
  };

  // Notes sidebar content rendered inside AppSidebar
  const notesSidebarContent = (
    <div className="flex flex-col h-full min-h-0">
      {/* Hidden HTML import file input */}
      <input
        ref={htmlImportInputRef}
        type="file"
        accept=".html,.htm"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => { const html = ev.target?.result as string; if (html) handleImportHtmlFile(html); };
          reader.readAsText(file);
          e.target.value = '';
        }}
      />
      {/* Tab switcher */}
      <div className="h-11 flex items-stretch px-2 border-b border-border/40 bg-card shrink-0">
        <button
          onClick={() => setActiveTab('notas')}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 px-2 text-[13px] font-semibold relative transition-colors duration-150",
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
            "flex-1 flex items-center justify-center gap-1.5 px-2 text-[13px] font-semibold relative transition-colors duration-150",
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
                {displayRootNotes.map(n => renderSidebarNote(n, 0))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Resources file list in sidebar */}
      {activeTab === 'recursos' && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden pt-3 pb-1 px-2 notion-sidebar-list">
          {resourcesLoading ? (
            <div className="space-y-0.5 px-1 py-1">
              {[1,2,3].map(i => <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />)}
            </div>
          ) : resourceFiles.length === 0 && resourceFolders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-3 text-center">
              <FileText className="h-10 w-10 text-foreground/30 mb-3" />
              <p className="text-sm text-foreground/50 mb-3">Sem recursos ainda</p>
              <button onClick={() => setShowAddResourceMenu(v => !v)} className="notion-item justify-center text-foreground/55 hover:text-foreground">
                <Plus className="h-3.5 w-3.5 mr-1" /><span className="text-sm">Adicionar recurso</span>
              </button>
            </div>
          ) : (
            <div className="modern-notes-appear">
              {/* Folders */}
              {resourceFolders.map(folder => {
                const folderFiles = resourceFiles.filter(f => f.folder_id === folder.id);
                const isExpanded = expandedResourceFolders.has(folder.id);
                return (
                  <div key={folder.id}>
                    <div
                      role="button"
                      className={cn('notion-item notion-item--folder group', folderDragOverId === folder.id && 'notion-item--drag-over')}
                      onClick={() => toggleResourceFolder(folder.id)}
                      onDragOver={e => {
                        if (!e.dataTransfer.types.includes('application/resource-id')) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        setFolderDragOverId(folder.id);
                      }}
                      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFolderDragOverId(null); }}
                      onDrop={e => {
                        e.preventDefault();
                        const fileId = e.dataTransfer.getData('application/resource-id');
                        setFolderDragOverId(null);
                        if (!fileId) return;
                        const file = resourceFiles.find(f => f.id === fileId);
                        if (file && file.folder_id !== folder.id) {
                          handleMoveResourceFileToFolder(fileId, folder.id);
                          setExpandedResourceFolders(prev => new Set([...prev, folder.id]));
                        }
                      }}
                    >
                      <ChevronRight className={cn('notion-chevron', isExpanded && 'notion-chevron--expanded', folderFiles.length === 0 && 'invisible')} />
                      {isExpanded
                        ? <FolderOpen className="notion-item-icon text-foreground/45" />
                        : <Folder className="notion-item-icon text-foreground/45" />
                      }
                      <span className="notion-item-title notion-folder-title">{folder.name}</span>
                      <div className="notion-item-actions">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                            <button className="notion-action-btn" title="Mais opções">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={e => { e.stopPropagation(); handleDeleteResourceFolder(folder); }}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    <div className={cn('notion-folder-children', isExpanded && 'expanded')}>
                      <div className="notion-folder-children-inner">
                        <div className="notion-indent-guide">
                        {folderFiles.length === 0 ? (
                          <p className="text-xs text-muted-foreground/40 px-3 py-1.5 italic">Pasta vazia</p>
                        ) : (
                          folderFiles.map(file => (
                            <ResourceItem
                              key={file.id}
                              file={file}
                              isSelected={selectedResourceId === file.id}
                              isRenaming={renamingResourceId === file.id}
                              renameValue={resourceRenameValue}
                              onSelect={() => setSelectedResourceId(file.id === selectedResourceId ? null : file.id)}
                              onRenameStart={() => { setRenamingResourceId(file.id); setResourceRenameValue(file.name); }}
                              onRenameChange={setResourceRenameValue}
                              onRenameCommit={() => {
                                const trimmed = resourceRenameValue.trim();
                                if (trimmed && trimmed !== file.name) handleResourceRename(file.id, trimmed);
                                setRenamingResourceId(null);
                              }}
                              onDelete={() => handleResourceDelete(file)}
                              onMoveToFolder={(folderId) => handleMoveResourceFileToFolder(file.id, folderId)}
                              folders={resourceFolders}
                              onDragStart={e => {
                                resourceDraggingRef.current = file.id;
                                e.dataTransfer.setData('application/resource-id', file.id);
                                e.dataTransfer.effectAllowed = 'move';
                                (e.currentTarget as HTMLElement).style.opacity = '0.4';
                              }}
                              onDragEnd={e => {
                                resourceDraggingRef.current = null;
                                setResourceDragOverId(null);
                                (e.currentTarget as HTMLElement).style.opacity = '';
                              }}
                              onDragOver={e => { e.preventDefault(); }}
                              onDrop={e => { e.preventDefault(); }}
                              dropIndicator={null}
                            />
                          ))
                        )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Root-level files (no folder) */}
              {resourceFiles.filter(f => !f.folder_id).map(file => (
                <ResourceItem
                  key={file.id}
                  file={file}
                  isSelected={selectedResourceId === file.id}
                  isRenaming={renamingResourceId === file.id}
                  renameValue={resourceRenameValue}
                  onSelect={() => setSelectedResourceId(file.id === selectedResourceId ? null : file.id)}
                  onRenameStart={() => { setRenamingResourceId(file.id); setResourceRenameValue(file.name); }}
                  onRenameChange={setResourceRenameValue}
                  onRenameCommit={() => {
                    const trimmed = resourceRenameValue.trim();
                    if (trimmed && trimmed !== file.name) handleResourceRename(file.id, trimmed);
                    setRenamingResourceId(null);
                  }}
                  onDelete={() => handleResourceDelete(file)}
                  onMoveToFolder={(folderId) => handleMoveResourceFileToFolder(file.id, folderId)}
                  folders={resourceFolders}
                  onDragStart={e => {
                    resourceDraggingRef.current = file.id;
                    e.dataTransfer.setData('application/resource-id', file.id);
                    e.dataTransfer.effectAllowed = 'move';
                    (e.currentTarget as HTMLElement).style.opacity = '0.4';
                  }}
                  onDragEnd={e => {
                    resourceDraggingRef.current = null;
                    setResourceDragOverId(null);
                    (e.currentTarget as HTMLElement).style.opacity = '';
                  }}
                  onDragOver={e => {
                    if (!e.dataTransfer.types.includes('application/resource-id')) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    setResourceDragOverId(file.id);
                    setResourceDragPosition(e.clientY < rect.top + rect.height / 2 ? 'above' : 'below');
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    const sourceId = e.dataTransfer.getData('application/resource-id');
                    setResourceDragOverId(null);
                    if (!sourceId || sourceId === file.id) return;
                    const rootFiles = resourceFiles.filter(f => !f.folder_id);
                    const fromIdx = rootFiles.findIndex(f => f.id === sourceId);
                    const toIdx = rootFiles.findIndex(f => f.id === file.id);
                    if (fromIdx === -1 || toIdx === -1) return;
                    const reordered = [...rootFiles];
                    const [moved] = reordered.splice(fromIdx, 1);
                    const insertAt = resourceDragPosition === 'above' ? toIdx : toIdx + 1;
                    reordered.splice(insertAt > fromIdx ? insertAt - 1 : insertAt, 0, moved);
                    handleResourceReorder(reordered.map((f, i) => ({ ...f, position: i })));
                  }}
                  dropIndicator={resourceDragOverId === file.id ? resourceDragPosition : null}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trash panel */}
      {activeTab === 'lixo' && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-2 px-2 notion-sidebar-list">
          {trashedNotes.length === 0 ? (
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
            style={{ maxHeight: showAddMenu ? '120px' : '0px', opacity: showAddMenu ? 1 : 0 }}
          >
            <div className="border-b border-border/20">
              <button
                onClick={() => { createNote(); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Nova nota</span>
              </button>
              <button
                onClick={() => { setNewFolderParentId(null); setShowNewFolder(true); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FolderPlus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Nova pasta</span>
              </button>
              <button
                onClick={() => { htmlImportInputRef.current?.click(); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <Upload className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Importar HTML</span>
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
          </div>
        </div>
      )}

      {/* Resources bottom action bar */}
      {activeTab === 'recursos' && (
        <div className="shrink-0 border-t border-border/30">
          <div
            className="overflow-hidden transition-all duration-200 ease-out"
            style={{ maxHeight: showAddResourceMenu ? '88px' : '0px', opacity: showAddResourceMenu ? 1 : 0 }}
          >
            <div className="border-b border-border/20">
              <button
                onClick={() => { setShowResourceUpload(true); setShowAddResourceMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <Upload className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Carregar recurso</span>
              </button>
              <button
                onClick={() => { setShowNewResourceFolder(true); setShowAddResourceMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FolderPlus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Nova pasta</span>
              </button>
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={() => setShowAddResourceMenu(v => !v)}
              className="flex-1 flex items-center gap-2 px-4 py-2.5 text-[14px] text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
            >
              <Plus className={cn("h-3.5 w-3.5 shrink-0 transition-transform duration-200", showAddResourceMenu && "rotate-45")} />
              <span>Adicionar</span>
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
            "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-ui-nav font-medium transition-colors duration-150 relative",
            activeTab === 'lixo'
              ? "text-foreground bg-foreground/[0.07]"
              : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.05]"
          )}
        >
          <Trash2 className="h-[18px] w-[18px] shrink-0" />
          <span>Apagados</span>
          {trashedNotes.length > 0 && (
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
        pageTitle={subject?.name || 'Cadeira'}
        headerRight={
          <div className="flex items-center gap-1.5">
            {isSaving && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="text-[12px]">A guardar...</span>
              </div>
            )}
          </div>
        }
      />
      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{ marginLeft: isMobile ? 0 : sidebarWidth }}
      >
        {/* Mobile top bar — hamburger + subject name */}
        {isMobile && (
          <div className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center gap-3 px-4 shrink-0 sticky top-0 z-10">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
            <h1 className="font-semibold text-sm truncate flex-1">{subject?.name || 'Cadeira'}</h1>
            <button
              onClick={() => navigate('/cadeiras')}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        )}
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
              onImportHtmlFile={handleImportHtmlFile}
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
              expandedNotes={expandedNotes}
              onToggleNoteExpand={toggleNoteExpand}
              onCreateSubPage={createSubPage}
              isReadMode={isReadMode}
              isLoading={notesLoading || subjectLoading || foldersLoading}
              getFolderIcon={getFolderIcon}
              getFolderColor={getFolderColor}
              subjectId={subjectId}
              activeTab='notas'
              onTabChange={setActiveTab as (tab: 'notas' | 'avaliacoes') => void}
              hideSidebar
              subjectName={subject?.name}
            />
          </div>

          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeTab === 'recursos'
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
            <ResourcesTab
              resourceFiles={resourceFiles}
              selectedFileId={selectedResourceId}
              onSelectFile={setSelectedResourceId}
              onUpload={() => setShowResourceUpload(true)}
              onRenameFile={handleResourceRename}
              onDeleteFile={id => handleResourceDelete(resourceFiles.find(f => f.id === id)!)}
              onReorderFiles={handleResourceReorder}
              subjectName={subject?.name}
            />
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
                    <BlockEditor
                      key={previewTrashNote.id}
                      content={previewTrashNote.content}
                      readOnly
                      onChange={() => {}}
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

      {/* New resource folder dialog */}
      <Dialog open={showNewResourceFolder} onOpenChange={setShowNewResourceFolder}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova pasta de recursos</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex flex-col gap-2">
              <Label>Nome da pasta</Label>
              <Input
                value={newResourceFolderName}
                onChange={e => setNewResourceFolderName(e.target.value)}
                placeholder="Ex: Aulas, Exames, Exercícios"
                onKeyDown={e => e.key === 'Enter' && handleCreateResourceFolder()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setShowNewResourceFolder(false)}>Cancelar</Button>
              <Button onClick={handleCreateResourceFolder}>Criar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource upload dialog */}
      <Dialog open={showResourceUpload} onOpenChange={setShowResourceUpload}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Carregar ficheiros</DialogTitle>
          </DialogHeader>
          <MultiFileUpload
            subjectId={subjectId || ''}
            onUploadComplete={handleResourceUploadComplete}
            onClose={() => setShowResourceUpload(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Confirm dialog */}
      {confirmDialogJsx}

    </div>
  );
}
