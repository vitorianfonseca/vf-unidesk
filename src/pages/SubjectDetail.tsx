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
import { Plus, ArrowLeft, Folder, Loader2, BookOpen, Briefcase, Code, GraduationCap, FileQuestion, Lightbulb, Star, FileText, FolderPlus, Search, Sparkles, Upload, File, FileImage, Trash2, RotateCcw, X, ZoomIn, ZoomOut, ExternalLink, Download } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useSubject, useSubjectBySlug } from '@/hooks/use-subjects';
import { useCreateNote, useDeleteNote, useSubjectNotes, useTogglePinNote, useUpdateNote, useUpdateNoteContent, useTrashedNotes, useRestoreNote, usePermanentDeleteNote } from '@/hooks/use-notes';
import { useCreateFolder, useDeleteFolder, useFolderTree, useUpdateFolder, useMoveFolder } from '@/hooks/use-folders';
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
import { ResourceFolderItem } from '@/components/subjects/ResourceFolderItem';
import type { ResourceFolderNode } from '@/components/subjects/ResourceFolderItem';
import { useResourceFiles, useCreateResourceFiles, useDeleteResourceFile, useRenameResourceFile, useReorderResourceFiles, useResourceFolders, useCreateResourceFolder, useDeleteResourceFolder, useRenameResourceFolder, useMoveResourceFileToFolder } from '@/hooks/use-resource-folders';
import type { ResourceFile, ResourceFolder } from '@/services/resource-folders.service';
import '@/components/subjects/modern-notes.css';

// Unified sidebar item reference (top-level items only)
type SidebarItemRef =
  | { type: 'note-folder'; id: string }
  | { type: 'note'; id: string }
  | { type: 'resource-folder'; id: string }
  | { type: 'resource'; id: string };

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
  const moveFolderMutation = useMoveFolder();

  const [notes, setNotes] = useState<LocalNote[]>([]);
  const [selectedId, setSelectedId] = useState<string>(() => {
    return localStorage.getItem(`selectedNote-${slug}`) || '';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isReadMode, setIsReadMode] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParentId, setNewFolderParentId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`expandedFolders-${slug}`);
    if (saved) {
      try { return new Set(JSON.parse(saved)); } catch { return new Set(); }
    }
    return new Set();
  });
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`expandedNotes-${slug}`);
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
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs for Delete keyboard shortcut
  const selectedIdRef = useRef(selectedId);     // always tracks current selectedId
  const focusedFolderIdRef = useRef<string | null>(null); // set when user clicks a folder row
  const deleteNoteRef = useRef<(id: string, e?: React.MouseEvent) => void>(() => {});
  const deleteFolderRef = useRef<(id: string) => void>(() => {});
  const htmlImportInputRef = useRef<HTMLInputElement>(null);

  // Ref to export the currently selected note as markdown (set by NotesTab)
  const exportNoteRef = useRef<(() => void) | null>(null);

  // PDF zoom state (for the active resource tab's PDF)
  const [activePdfScale, setActivePdfScale] = useState(0.85);
  const pdfZoomInputRef = useRef<HTMLInputElement>(null);
  // Keep zoom input in sync when scale changes externally (pinch zoom, tab switch)
  useEffect(() => {
    if (pdfZoomInputRef.current && document.activeElement !== pdfZoomInputRef.current) {
      pdfZoomInputRef.current.value = `${Math.round(activePdfScale * 100)}%`;
    }
  }, [activePdfScale]);

  // Active content state (what to show in the main area)
  const [activeContent, setActiveContent] = useState<'notas' | 'recursos' | 'lixo'>(() => {
    const saved = localStorage.getItem(`subject-tab-${slug}`);
    if (saved === 'recursos' || saved === 'lixo') return saved;
    return 'notas';
  });

  // Keyboard shortcuts for tabs (Alt+1, Alt+2)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey) {
        if (e.key === '1') {
          e.preventDefault();
          setActiveContent('notas');
        } else if (e.key === '2') {
          e.preventDefault();
          setActiveContent('recursos');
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
      if (activeContentRef.current !== 'notas') return;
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
  const activeContentRef = useRef(activeContent);
  activeContentRef.current = activeContent;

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
        const cur = activeContentRef.current;
        if (cur === 'lixo') { accX = 0; return; }
        const idx = TABS.indexOf(cur);
        if (accX > 0 && idx < TABS.length - 1) {
          setActiveContent(TABS[idx + 1]);
        } else if (accX < 0 && idx > 0) {
          setActiveContent(TABS[idx - 1]);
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

  // Resources state
  const { data: resourceFiles = [], isLoading: resourcesLoading } = useResourceFiles(subjectId || '');
  const createResourceFiles = useCreateResourceFiles();
  const deleteResourceFile = useDeleteResourceFile();
  const renameResourceFile = useRenameResourceFile();
  const reorderResourceFiles = useReorderResourceFiles();
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(() => {
    return localStorage.getItem(`selectedResource-${slug}`) || null;
  });

  // Unified tab list — holds both note tabs and resource tabs in order of opening
  type UnifiedTab = { type: 'note'; id: string } | { type: 'resource'; id: string };
  const [openUnifiedTabs, setOpenUnifiedTabs] = useState<UnifiedTab[]>([]);

  // Add note tab when a note is selected
  useEffect(() => {
    if (!selectedId) return;
    setOpenUnifiedTabs(prev => {
      if (prev.some(t => t.type === 'note' && t.id === selectedId)) return prev;
      return [...prev, { type: 'note', id: selectedId }];
    });
  }, [selectedId]);

  // Add resource tab when a resource is selected
  useEffect(() => {
    if (!selectedResourceId) return;
    setOpenUnifiedTabs(prev => {
      if (prev.some(t => t.type === 'resource' && t.id === selectedResourceId)) return prev;
      return [...prev, { type: 'resource', id: selectedResourceId }];
    });
  }, [selectedResourceId]);

  // Clean up deleted note tabs
  useEffect(() => {
    if (notesLoading) return;
    setOpenUnifiedTabs(prev => prev.filter(t => t.type !== 'note' || notes.some(n => n.id === t.id)));
  }, [notes, notesLoading]);

  // Clean up deleted resource tabs
  useEffect(() => {
    if (resourcesLoading) return;
    setOpenUnifiedTabs(prev => prev.filter(t => t.type !== 'resource' || resourceFiles.some(f => f.id === t.id)));
  }, [resourceFiles, resourcesLoading]);

  const selectUnifiedTab = (tab: UnifiedTab) => {
    if (tab.type === 'note') { setSelectedId(tab.id); setActiveContent('notas'); }
    else { setSelectedResourceId(tab.id); setActiveContent('recursos'); }
  };

  const closeUnifiedTab = (tab: UnifiedTab, e: React.MouseEvent) => {
    e.stopPropagation();
    const idx = openUnifiedTabs.findIndex(t => t.type === tab.type && t.id === tab.id);
    const newTabs = openUnifiedTabs.filter(t => !(t.type === tab.type && t.id === tab.id));
    setOpenUnifiedTabs(newTabs);
    const isActive = (tab.type === 'note' && selectedId === tab.id) || (tab.type === 'resource' && selectedResourceId === tab.id);
    if (isActive) {
      const next = newTabs[Math.min(idx, newTabs.length - 1)];
      if (next) selectUnifiedTab(next);
      else { setSelectedId(''); setSelectedResourceId(null); setActiveContent('notas'); }
    }
  };

  const [showResourceUpload, setShowResourceUpload] = useState(false);
  const [uploadTargetFolderId, setUploadTargetFolderId] = useState<string | null>(null);
  const [renamingResourceId, setRenamingResourceId] = useState<string | null>(null);
  const [resourceRenameValue, setResourceRenameValue] = useState('');
  const resourceDraggingRef = useRef<string | null>(null);

  // Resource folders
  const { data: resourceFolders = [] } = useResourceFolders(subjectId || '');
  const createResourceFolder = useCreateResourceFolder();
  const deleteResourceFolderMutation = useDeleteResourceFolder();
  const renameResourceFolderMutation = useRenameResourceFolder();
  const moveResourceFileToFolder = useMoveResourceFileToFolder();
  const [showNewResourceFolder, setShowNewResourceFolder] = useState(false);
  const [newResourceFolderName, setNewResourceFolderName] = useState('');
  const [newResourceFolderParentId, setNewResourceFolderParentId] = useState<string | null>(null);
  const [expandedResourceFolders, setExpandedResourceFolders] = useState<Set<string>>(new Set());
  const [folderDragOverId, setFolderDragOverId] = useState<string | null>(null);
  const [renameResourceFolderId, setRenameResourceFolderId] = useState<string | null>(null);
  const [renameResourceFolderName, setRenameResourceFolderName] = useState('');

  // Build folder tree (supports sub-folders via parent_id)
  const resourceFolderTree = useMemo((): ResourceFolderNode[] => {
    const map = new Map<string, ResourceFolderNode>();
    resourceFolders.forEach(f => map.set(f.id, { ...f, children: [] }));
    const roots: ResourceFolderNode[] = [];
    map.forEach(f => {
      if (f.parent_id && map.has(f.parent_id)) {
        map.get(f.parent_id)!.children.push(f);
      } else {
        roots.push(f);
      }
    });
    return roots;
  }, [resourceFolders]);

  const handleResourceUploadComplete = async (uploaded: { name: string; url: string; type: string }[]) => {
    try {
      await createResourceFiles.mutateAsync({
        subjectId: subjectId || '',
        files: uploaded.map(f => ({ subject_id: subjectId || '', name: f.name, url: f.url, file_type: f.type, folder_id: uploadTargetFolderId })),
      });
      setShowResourceUpload(false);
      setUploadTargetFolderId(null);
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
      await createResourceFolder.mutateAsync({ subjectId: subjectId || '', name, parentId: newResourceFolderParentId });
      setNewResourceFolderName('');
      setNewResourceFolderParentId(null);
      setShowNewResourceFolder(false);
      toast.success('Pasta criada.');
    } catch {
      toast.error('Erro ao criar pasta.');
    }
  };

  const handleStartRenameResourceFolder = (folder: { id: string; name: string }) => {
    setRenameResourceFolderId(folder.id);
    setRenameResourceFolderName(folder.name);
  };

  const handleConfirmRenameResourceFolder = async () => {
    if (!renameResourceFolderId || !renameResourceFolderName.trim()) return;
    try {
      await renameResourceFolderMutation.mutateAsync({ id: renameResourceFolderId, name: renameResourceFolderName.trim(), subjectId: subjectId || '' });
      toast.success('Pasta renomeada.');
      setRenameResourceFolderId(null);
    } catch {
      toast.error('Erro ao renomear pasta.');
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

  // Move a resource when dropped on a note-folder: find/create a matching resource-folder by name
  const handleMoveResourceToNoteFolder = async (resourceId: string, noteFolderId: string) => {
    const findInTree = (nodes: any[], id: string): any => {
      for (const n of nodes) {
        if (n.id === id) return n;
        const found = findInTree(n.children || n.subfolders || [], id);
        if (found) return found;
      }
      return null;
    };
    const noteFolder = findInTree(folderTree, noteFolderId);
    if (!noteFolder) return;

    const rFolder = resourceFolders.find(f => f.name === noteFolder.name && !f.parent_id);
    if (!rFolder) {
      try {
        const newId = await createResourceFolder.mutateAsync({ subjectId: subjectId || '', name: noteFolder.name });
        await handleMoveResourceFileToFolder(resourceId, newId);
      } catch {
        toast.error('Erro ao mover ficheiro.');
      }
      return;
    }
    await handleMoveResourceFileToFolder(resourceId, rFolder.id);
  };

  const toggleResourceFolder = (id: string) => {
    setExpandedResourceFolders(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const expandResourceFolder = (id: string) => {
    setExpandedResourceFolders(prev => new Set([...prev, id]));
  };

  // Unified sidebar order — persists to localStorage; null = default order
  const [unifiedOrder, setUnifiedOrder] = useState<SidebarItemRef[] | null>(() => {
    const saved = localStorage.getItem(`sidebar-order-${slug}`);
    if (saved) try { return JSON.parse(saved) as SidebarItemRef[]; } catch { return null; }
    return null;
  });
  // Which item is being dragged (composite key "type:id")
  const [draggingSidebarKey, setDraggingSidebarKey] = useState<string | null>(null);
  // Ref to track current unified drag item — avoids relying on dataTransfer.types
  const draggingSidebarItemRef = useRef<SidebarItemRef | null>(null);
  // Drop-over state — single object avoids double re-renders; ref skips redundant updates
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

  // Loading bar — fires whenever the selected note or resource changes
  useEffect(() => {
    if (!selectedId && !selectedResourceId) return;
    setIsTransitioning(true);
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => setIsTransitioning(false), 500);
    return () => { if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current); };
  }, [selectedId, selectedResourceId]);

  // Persist selected note
  useEffect(() => {
    if (slug) localStorage.setItem(`selectedNote-${slug}`, selectedId);
  }, [selectedId, slug]);

  // Persist selected resource
  useEffect(() => {
    if (!slug) return;
    if (selectedResourceId) localStorage.setItem(`selectedResource-${slug}`, selectedResourceId);
    else localStorage.removeItem(`selectedResource-${slug}`);
  }, [selectedResourceId, slug]);

  // Clear saved resource if the file no longer exists (deleted in a previous session)
  useEffect(() => {
    if (!selectedResourceId || resourceFiles.length === 0) return;
    if (!resourceFiles.some(f => f.id === selectedResourceId)) setSelectedResourceId(null);
  }, [resourceFiles, selectedResourceId]);

  // Load unified order from localStorage when subjectId first becomes available
  const unifiedOrderLoadedRef = useRef(false);
  useEffect(() => {
    // sidebar-order is already loaded in the useState initializer via slug;
    // this effect only runs once in case the initializer missed it (should not happen)
    if (unifiedOrderLoadedRef.current) return;
    unifiedOrderLoadedRef.current = true;
  }, []);

  // Persist states
  useEffect(() => {
    if (slug) localStorage.setItem(`subject-tab-${slug}`, activeContent);
  }, [activeContent, slug]);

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

  // Merge local notes state into folderTree so FolderItem always shows the latest titles
  const mergedFolderTree = useMemo(() => {
    const noteById = new Map(notes.map(n => [n.id, n]));
    function mergeFolder(folder: any): any {
      return {
        ...folder,
        notes: (folder.notes ?? []).map((fn: any) =>
          noteById.has(fn.id) ? { ...fn, title: noteById.get(fn.id)!.title } : fn
        ),
        children: (folder.children ?? []).map(mergeFolder),
      };
    }
    return folderTree.map(mergeFolder);
  }, [folderTree, notes]);

  // Note folder names — used to hide matching resource folders from top level
  const noteFolderNames = useMemo(() => new Set(folderTree.map((f: any) => f.name as string)), [folderTree]);

  // Unified display list — all top-level sidebar items in one ordered list
  const displayUnifiedItems = useMemo((): SidebarItemRef[] => {
    const rootNotes = notes.filter(n => !n.folder_id && !n.parent_id && (!searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase())));
    const rootResourceFiles = resourceFiles.filter(f => !f.folder_id);
    // Hide resource folders that have a same-name note folder — their files are shown inside the note folder
    const rootResourceFolders = resourceFolderTree.filter(f => !noteFolderNames.has(f.name));

    const currentItems: SidebarItemRef[] = [
      ...folderTree.map(f => ({ type: 'note-folder' as const, id: f.id })),
      ...rootNotes.map(n => ({ type: 'note' as const, id: n.id })),
      ...rootResourceFolders.map(f => ({ type: 'resource-folder' as const, id: f.id })),
      ...rootResourceFiles.map(f => ({ type: 'resource' as const, id: f.id })),
    ];

    if (!unifiedOrder) return currentItems;

    const currentSet = new Set(currentItems.map(i => `${i.type}:${i.id}`));
    const orderedSet = new Set(unifiedOrder.map(i => `${i.type}:${i.id}`));
    const ordered = unifiedOrder.filter(i => currentSet.has(`${i.type}:${i.id}`));
    const newItems = currentItems.filter(i => !orderedSet.has(`${i.type}:${i.id}`));
    return [...ordered, ...newItems];
  }, [unifiedOrder, folderTree, notes, resourceFolderTree, resourceFiles, searchQuery, noteFolderNames]);

  // Persist unified order
  useEffect(() => {
    if (!slug || !unifiedOrder) return;
    localStorage.setItem(`sidebar-order-${slug}`, JSON.stringify(unifiedOrder));
  }, [unifiedOrder, slug]);

  const reorderUnified = useCallback((dragged: SidebarItemRef, target: SidebarItemRef, pos: 'before' | 'after') => {
    setUnifiedOrder(prev => {
      const current = prev ?? displayUnifiedItems;
      const draggedKey = `${dragged.type}:${dragged.id}`;
      const targetKey = `${target.type}:${target.id}`;
      const without = current.filter(i => `${i.type}:${i.id}` !== draggedKey);
      const targetIdx = without.findIndex(i => `${i.type}:${i.id}` === targetKey);
      if (targetIdx === -1) return current;
      const insertAt = pos === 'before' ? targetIdx : targetIdx + 1;
      return [...without.slice(0, insertAt), dragged, ...without.slice(insertAt)];
    });
  }, [displayUnifiedItems]);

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
    if (!slug) return;
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedFolders-${slug}`, JSON.stringify([...expandedFolders]));
    }, 400);
    return () => clearTimeout(timer);
  }, [expandedFolders, slug]);

  useEffect(() => {
    if (!slug) return;
    const timer = setTimeout(() => {
      localStorage.setItem(`expandedNotes-${slug}`, JSON.stringify([...expandedNotes]));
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
    setSelectedId(prev => prev === id ? '' : id);
    setActiveContent('notas');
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
    // Optimistic update — reflect the move immediately in local state
    setNotes(prev => prev.map(n =>
      n.id === noteId ? { ...n, folder_id: targetFolderId || undefined } : n
    ));
    // Auto-expand the target folder so the moved note is visible
    if (targetFolderId) {
      setExpandedFolders(prev => {
        const next = new Set(prev);
        next.add(targetFolderId);
        return next;
      });
    }
    try {
      await updateNoteMutation.mutateAsync({
        id: noteId,
        updates: { folder_id: targetFolderId },
      });
      // Also refresh folder tree to update note counts
      queryClient.invalidateQueries({ queryKey: ['folders', 'tree', subjectId] });
      toast.success(targetFolderId ? 'Nota movida para a pasta' : 'Nota movida para a raiz');
    } catch {
      // Revert optimistic update by refetching
      queryClient.invalidateQueries({ queryKey: ['notes', 'subject', subjectId] });
      toast.error('Erro ao mover nota');
    }
  };

  // Move folder into another folder (drag & drop)
  const handleMoveFolder = async (folderId: string, targetFolderId: string | null) => {
    if (folderId === targetFolderId) return;
    try {
      await moveFolderMutation.mutateAsync({ id: folderId, parentId: targetFolderId });
      if (targetFolderId) {
        setExpandedFolders(prev => { const next = new Set(prev); next.add(targetFolderId); return next; });
      }
    } catch {
      toast.error('Erro ao mover pasta');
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
    return (
      <div key={n.id} style={depth > 0 ? { paddingLeft: `${depth * 14}px` } : undefined}>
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
      {/* Tab header */}
      <div className="h-11 flex items-center border-b border-border/40 bg-card shrink-0 px-3">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/55 whitespace-nowrap">
          Notas / Recursos
        </p>
      </div>

      {/* Scrollable area — both sections visible simultaneously */}

      <div className="flex-1 overflow-y-auto overflow-x-hidden notion-sidebar-list">

        {/* ── UNIFIED CONTENT LIST ─────────────────────────────── */}
        <div className="pt-3 px-2 pb-1">
          {(notesLoading || subjectLoading || foldersLoading || resourcesLoading) ? (
            <div className="space-y-0.5 px-1 py-1">
              {[1,2,3,4].map(i => <div key={i} className="h-[27px] rounded-[4px] bg-foreground/[0.05] modern-skeleton" />)}
            </div>
          ) : (
            <div className="modern-notes-appear">
              {displayUnifiedItems.length === 0 && (
                <div className="flex flex-col items-center py-4 px-3 text-center">
                  <p className="text-xs text-foreground/40">Nenhum conteúdo ainda</p>
                </div>
              )}
              {displayUnifiedItems.map(item => {
                const itemKey = `${item.type}:${item.id}`;
                const isDropTarget = sidebarDropTarget?.id === itemKey;
                const isDragging = draggingSidebarKey === itemKey;
                return (
                  <div
                    key={itemKey}
                    className={cn('relative', isDragging && 'opacity-40')}
                    onDragStart={e => {
                      // Bubbles from inner draggable — track via ref (avoids dataTransfer conflicts)
                      draggingSidebarItemRef.current = item;
                      setDraggingSidebarKey(itemKey);
                    }}
                    onDragEnd={() => {
                      draggingSidebarItemRef.current = null;
                      setDraggingSidebarKey(null);
                      setDropTarget(null);
                    }}
                    onDragOver={e => {
                      const dragged = draggingSidebarItemRef.current;
                      if (!dragged) return;
                      // Use dataTransfer.types (always accurate regardless of drag source nesting)
                      // to yield to inner folder drop handlers
                      if (item.type === 'note-folder' && (e.dataTransfer.types.includes('application/note-id') || e.dataTransfer.types.includes('application/resource-id'))) return;
                      if (item.type === 'resource-folder' && e.dataTransfer.types.includes('application/resource-id')) return;
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setDropTarget(itemKey, e.clientY < rect.top + rect.height / 2 ? 'before' : 'after');
                    }}
                    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null); }}
                    onDrop={e => {
                      const dragged = draggingSidebarItemRef.current;
                      if (!dragged) return;
                      // Use dataTransfer.types to yield to inner folder drop handlers
                      if (item.type === 'note-folder' && (e.dataTransfer.types.includes('application/note-id') || e.dataTransfer.types.includes('application/resource-id'))) { setDropTarget(null); return; }
                      if (item.type === 'resource-folder' && e.dataTransfer.types.includes('application/resource-id')) { setDropTarget(null); return; }
                      e.preventDefault();
                      setDropTarget(null);
                      setDraggingSidebarKey(null);
                      draggingSidebarItemRef.current = null;
                      const draggedKey = `${dragged.type}:${dragged.id}`;
                      if (draggedKey === itemKey) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pos: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                      reorderUnified(dragged, item, pos);
                    }}
                  >
                    {isDropTarget && sidebarDropTarget?.pos === 'before' && <div className="sidebar-drop-indicator" />}

                    {/* Item content */}
                    {item.type === 'note-folder' && (() => {
                      const folder = folderTree.find(f => f.id === item.id);
                      if (!folder) return null;
                      // Find a matching resource folder by name and pass its files
                      const matchingRFolder = resourceFolders.find(rf => rf.name === folder.name && !rf.parent_id);
                      const folderResources = matchingRFolder ? resourceFiles.filter(f => f.folder_id === matchingRFolder.id) : [];
                      return (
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
                          onUploadResource={() => { setUploadTargetFolderId(matchingRFolder?.id ?? null); setShowResourceUpload(true); }}
                          onCreateSubfolder={() => { setNewFolderParentId(folder.id); setShowNewFolder(true); }}
                          onRenameFolder={() => startRenameFolder(folder.id, folder.name)}
                          onDeleteFolder={() => deleteFolder(folder.id)}
                          isReadMode={isReadMode}
                          getFolderIcon={getFolderIcon}
                          getFolderColor={getFolderColor}
                          expandedFolders={expandedFolders}
                          toggleFolder={toggleFolder}
                          onMoveNote={handleMoveNote}
                          onMoveResource={handleMoveResourceToNoteFolder}
                          searchQuery={searchQuery}
                          onFolderFocus={handleFolderFocus}
                          resources={folderResources}
                          onSelectResource={id => {
                            if (selectedResourceId === id) { setSelectedResourceId(null); setActiveContent('notas'); }
                            else { setSelectedResourceId(id); setActiveContent('recursos'); }
                          }}
                        />
                      );
                    })()}

                    {item.type === 'note' && (() => {
                      const note = notes.find(n => n.id === item.id);
                      if (!note) return null;
                      return renderSidebarNote(note, 0);
                    })()}

                    {item.type === 'resource-folder' && (() => {
                      const folder = resourceFolderTree.find(f => f.id === item.id);
                      if (!folder) return null;
                      return (
                        <ResourceFolderItem
                          folder={folder}
                          allFiles={resourceFiles}
                          allFolders={resourceFolders}
                          expandedFolders={expandedResourceFolders}
                          onToggle={toggleResourceFolder}
                          onExpand={expandResourceFolder}
                          selectedFileId={selectedResourceId}
                          onSelectFile={id => { setSelectedResourceId(id); setActiveContent('recursos'); }}
                          renamingFileId={renamingResourceId}
                          renameFileValue={resourceRenameValue}
                          onRenameFileStart={file => { setRenamingResourceId(file.id); setResourceRenameValue(file.name); }}
                          onRenameFileChange={setResourceRenameValue}
                          onRenameFileCommit={(fileId, originalName) => {
                            const trimmed = resourceRenameValue.trim();
                            if (trimmed && trimmed !== originalName) handleResourceRename(fileId, trimmed);
                            setRenamingResourceId(null);
                          }}
                          onDeleteFile={handleResourceDelete}
                          onMoveFileToFolder={(fileId, folderId) => handleMoveResourceFileToFolder(fileId, folderId)}
                          folderDragOverId={folderDragOverId}
                          onFolderDragOver={setFolderDragOverId}
                          onFolderDragLeave={() => setFolderDragOverId(null)}
                          onFolderDrop={(folderId, fileId) => {
                            setFolderDragOverId(null);
                            const id = fileId || resourceDraggingRef.current || '';
                            if (!id) return;
                            const file = resourceFiles.find(f => f.id === id);
                            if (file && file.folder_id !== folderId) handleMoveResourceFileToFolder(id, folderId);
                          }}
                          onRenameFolder={handleStartRenameResourceFolder}
                          onDeleteFolder={handleDeleteResourceFolder}
                          onCreateSubfolder={parentId => {
                            setNewResourceFolderParentId(parentId);
                            setNewResourceFolderName('');
                            setShowNewResourceFolder(true);
                          }}
                          onUpload={() => { setUploadTargetFolderId(folder.id); setShowResourceUpload(true); }}
                        />
                      );
                    })()}

                    {item.type === 'resource' && (() => {
                      const file = resourceFiles.find(f => f.id === item.id);
                      if (!file) return null;
                      return (
                        <ResourceItem
                          file={file}
                          isSelected={selectedResourceId === file.id}
                          isRenaming={renamingResourceId === file.id}
                          renameValue={resourceRenameValue}
                          onSelect={() => { setSelectedResourceId(file.id === selectedResourceId ? null : file.id); setActiveContent('recursos'); }}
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
                            (e.currentTarget as HTMLElement).style.opacity = '';
                          }}
                          onDragOver={e => {
                            if (!e.dataTransfer.types.includes('application/resource-id')) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                          }}
                          onDrop={e => { e.preventDefault(); }}
                          dropIndicator={null}
                        />
                      );
                    })()}

                    {isDropTarget && sidebarDropTarget?.pos === 'after' && <div className="sidebar-drop-indicator" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── LIXO section (shown when active) ────────────────── */}
        {activeContent === 'lixo' && (
          <div className="px-2 pt-1 pb-2">
            <div className="flex items-center gap-1 px-1 py-0.5 mb-1">
              <span className="flex-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/40 select-none">Apagados</span>
            </div>
            {trashedNotes.length === 0 ? (
              <div className="flex flex-col items-center py-4 px-3 text-center">
                <p className="text-xs text-foreground/40">Lixo vazio</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {trashedNotes.map(note => (
                  <div
                    key={note.id}
                    className={cn("notion-item group cursor-pointer", previewTrashNote?.id === note.id && "notion-item--selected")}
                    onClick={() => setPreviewTrashNote(note)}
                  >
                    <File className="notion-item-icon opacity-60" />
                    <span className="notion-item-title opacity-75 flex-1 truncate">{note.title}</span>
                    <button onClick={(e) => { e.stopPropagation(); handleRestoreNote(note); }} title="Restaurar" className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-primary hover:bg-primary/10 transition-all shrink-0">
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handlePermanentDeleteNote(note); }} title="Apagar definitivamente" className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive hover:bg-destructive/10 transition-all shrink-0">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ── Unified bottom action bar ────────────────────────── */}
      {!isReadMode && (
        <div className="shrink-0 border-t border-border/30">
          <div
            className="overflow-hidden transition-all duration-200 ease-out"
            style={{ maxHeight: showAddMenu ? '280px' : '0px', opacity: showAddMenu ? 1 : 0 }}
          >
            <div className="border-b border-border/20">
              <button
                onClick={() => { createNote(); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Adicionar nota</span>
              </button>
              <button
                onClick={() => { setNewFolderParentId(null); setShowNewFolder(true); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <FolderPlus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Adicionar pasta</span>
              </button>
              <button
                onClick={() => { setShowResourceUpload(true); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <Upload className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Adicionar recurso</span>
              </button>
              <button
                onClick={() => { htmlImportInputRef.current?.click(); setShowAddMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-[15px] text-foreground/70 hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>Importar HTML</span>
              </button>
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={() => setShowAddMenu(v => !v)}
              className="flex-1 flex items-center gap-2 px-4 py-2.5 text-[15px] text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] transition-colors"
            >
              <Plus className={cn("h-3.5 w-3.5 shrink-0 transition-transform duration-200", showAddMenu && "rotate-45")} />
              <span>Adicionar</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom bar: Trash */}
      <div className="shrink-0 border-t border-border/40 flex flex-col px-2 py-1.5 gap-0.5">
        <button
          onClick={() => setActiveContent(activeContent === 'lixo' ? 'notas' : 'lixo')}
          title="Apagados"
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[14px] font-medium transition-colors duration-150 relative",
            activeContent === 'lixo'
              ? "text-foreground bg-foreground/[0.07]"
              : "text-muted-foreground/60 hover:text-foreground hover:bg-foreground/[0.05]"
          )}
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" />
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
        className="flex-1 flex flex-col overflow-hidden relative"
        style={{ marginLeft: isMobile ? 0 : (sidebarCollapsed ? 32 : sidebarWidth) }}
      >
        {/* Transition progress bar */}
        <div className={cn(
          'absolute top-0 left-0 right-0 h-[2px] z-50 overflow-hidden pointer-events-none',
          isTransitioning ? 'opacity-100' : 'opacity-0 transition-opacity duration-300'
        )}>
          <div className="h-full bg-primary subject-loading-bar" />
        </div>
        {/* Mobile top bar — hamburger + subject name */}
        {isMobile && (
          <div className="h-11 border-b border-border bg-card/80 backdrop-blur-sm flex items-center gap-2 px-3 shrink-0 sticky top-0 z-10">
            <button
              onClick={() => navigate('/cadeiras')}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-sm font-medium shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Cadeiras</span>
            </button>
            <h1 className="font-semibold text-sm truncate flex-1 text-center">{subject?.name || 'Cadeira'}</h1>
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
          </div>
        )}
        {/* Subject name bar — desktop only, above tab bar */}
        {!isMobile && (
          <div className="h-12 shrink-0 border-b border-border/40 bg-card flex items-center justify-center px-4">
            <span className="text-[17px] font-semibold text-foreground/75 tracking-tight truncate">{subject?.name || ''}</span>
          </div>
        )}
        {/* Unified tab bar — note + resource tabs together, desktop only */}
        {!isMobile && openUnifiedTabs.length > 0 && (
          <div className="flex items-stretch h-11 shrink-0 border-b border-border/50 bg-card overflow-x-auto notes-tabbar">
            {openUnifiedTabs.map(tab => {
              const isNote = tab.type === 'note';
              const isActive = isNote
                ? activeContent === 'notas' && selectedId === tab.id
                : activeContent === 'recursos' && selectedResourceId === tab.id;
              const title = isNote
                ? (notes.find(n => n.id === tab.id)?.title || 'Sem título')
                : (resourceFiles.find(f => f.id === tab.id)?.name || 'Sem título');
              return (
                <div
                  key={`${tab.type}:${tab.id}`}
                  role="button"
                  onClick={() => selectUnifiedTab(tab)}
                  className={cn(
                    "group flex items-center gap-1.5 px-3 border-r border-border/40 cursor-pointer shrink-0 max-w-[180px] min-w-0 relative",
                    "text-[14px] font-semibold transition-colors duration-100 select-none",
                    isActive
                      ? "bg-card text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  {!isNote && <File className="h-3.5 w-3.5 shrink-0 opacity-60" />}
                  <span className="truncate flex-1 min-w-0">{title}</span>
                  <button
                    onClick={e => closeUnifiedTab(tab, e)}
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
            {/* Note export — shown when active tab is a note */}
            {activeContent === 'notas' && selectedId && (
              <div className="flex items-center shrink-0 px-2 border-l border-border/30 ml-auto">
                <button
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
                  title="Exportar nota (.md)"
                  onClick={() => exportNoteRef.current?.()}
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {/* PDF zoom controls — shown when active tab is a PDF resource */}
            {(() => {
              const activeFile = activeContent === 'recursos' && selectedResourceId
                ? resourceFiles.find(f => f.id === selectedResourceId)
                : null;
              if (!activeFile || activeFile.type !== 'pdf') return null;
              return (
                <div className="flex items-center gap-0.5 shrink-0 px-2 border-l border-border/30 ml-auto">
                  <button
                    className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
                    onClick={() => setActivePdfScale(s => +(Math.max(0.25, s - 0.25)).toFixed(2))}
                    title="Diminuir zoom"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <input
                    ref={pdfZoomInputRef}
                    type="text"
                    className="text-[13px] text-muted-foreground min-w-[44px] text-center bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-border rounded px-1"
                    defaultValue={`${Math.round(activePdfScale * 100)}%`}
                    onFocus={e => e.target.select()}
                    onBlur={e => {
                      const n = parseFloat(e.target.value.replace('%', '').trim());
                      if (!isNaN(n) && n >= 10 && n <= 500) setActivePdfScale(+(n / 100).toFixed(2));
                      else e.target.value = `${Math.round(activePdfScale * 100)}%`;
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                      if (e.key === 'Escape') { (e.target as HTMLInputElement).value = `${Math.round(activePdfScale * 100)}%`; (e.target as HTMLInputElement).blur(); }
                    }}
                  />
                  <button
                    className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
                    onClick={() => setActivePdfScale(s => +(Math.min(5, s + 0.25)).toFixed(2))}
                    title="Aumentar zoom"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <div className="w-px h-4 bg-border/40 mx-0.5" />
                  <a href={activeFile.url} target="_blank" rel="noopener noreferrer" title="Abrir em nova aba"
                    className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground/50 hover:text-foreground hover:bg-secondary transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              );
            })()}
          </div>
        )}
        {/* Content area — all tabs kept mounted, animated with opacity + translate */}
        <div className="relative flex-1 min-h-0 overflow-hidden w-full">
          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeContent === 'notas' || (activeContent === 'recursos' && !selectedResourceId)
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
              onMoveFolder={handleMoveFolder}
              folderTree={mergedFolderTree}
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
              onTabChange={setActiveContent as (tab: 'notas' | 'avaliacoes') => void}
              hideSidebar
              hideTabBar
              hideSubjectBar
              subjectName={subject?.name}
              onUploadResource={() => setShowResourceUpload(true)}
              exportNoteRef={exportNoteRef}
            />
          </div>

          <div className={cn(
            "absolute inset-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out",
            activeContent === 'recursos' && !!selectedResourceId
              ? 'opacity-100 translate-y-0 z-10 pointer-events-auto'
              : 'opacity-0 translate-y-1 z-0 pointer-events-none'
          )}>
            <ResourcesTab
              resourceFiles={resourceFiles}
              selectedFileId={selectedResourceId}
              onSelectFile={id => { setSelectedResourceId(id); if (id) setActivePdfScale(0.85); }}
              onUpload={() => setShowResourceUpload(true)}
              onRenameFile={handleResourceRename}
              onDeleteFile={id => handleResourceDelete(resourceFiles.find(f => f.id === id)!)}
              onReorderFiles={handleResourceReorder}
              subjectName={subject?.name}
              hideTabBar
              hideSubjectBar
              externalPdfScale={activePdfScale}
              onExternalPdfScaleChange={setActivePdfScale}
            />
          </div>

          <div className={cn(
            "absolute inset-0 flex flex-col bg-muted/30 transition-[opacity,transform] duration-200 ease-out",
            activeContent === 'lixo'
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

          {/* Mobile empty state — no duplicate list, sidebar handles navigation */}
          {/* Mobile empty state — same welcome card as desktop */}
          {isMobile && !selectedId && !selectedResourceId && activeContent !== 'lixo' && (
            <div className="absolute inset-0 z-20 bg-background overflow-y-auto">
              <div className="p-4">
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
                  <div className="relative px-5 py-6">
                    <p className="text-muted-foreground mb-1 text-sm">O teu espaço de estudo</p>
                    <h2 className="text-2xl font-semibold text-foreground mb-3">Notas & Recursos</h2>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-5">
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
                        <Button size="sm" onClick={() => createNote()} className="h-10 px-5 text-[0.9375rem]">
                          <Plus className="h-4 w-4 mr-1.5" />
                          Nova nota
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setShowResourceUpload(true)} className="h-10 px-5 text-[0.9375rem]">
                          <Plus className="h-4 w-4 mr-1.5" />
                          Adicionar recurso
                        </Button>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}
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
      <Dialog open={showNewResourceFolder} onOpenChange={open => { setShowNewResourceFolder(open); if (!open) setNewResourceFolderParentId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{newResourceFolderParentId ? 'Nova subpasta' : 'Nova pasta de recursos'}</DialogTitle>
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
              <Button variant="ghost" onClick={() => { setShowNewResourceFolder(false); setNewResourceFolderParentId(null); }}>Cancelar</Button>
              <Button onClick={handleCreateResourceFolder}>Criar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename resource folder dialog */}
      <Dialog open={!!renameResourceFolderId} onOpenChange={open => !open && setRenameResourceFolderId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renomear pasta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex flex-col gap-2">
              <Label>Novo nome</Label>
              <Input
                value={renameResourceFolderName}
                onChange={e => setRenameResourceFolderName(e.target.value)}
                placeholder="Nome da pasta"
                onKeyDown={e => e.key === 'Enter' && handleConfirmRenameResourceFolder()}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" onClick={() => setRenameResourceFolderId(null)}>Cancelar</Button>
              <Button onClick={handleConfirmRenameResourceFolder}>Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource upload dialog */}
      <Dialog open={showResourceUpload} onOpenChange={v => { setShowResourceUpload(v); if (!v) setUploadTargetFolderId(null); }}>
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
