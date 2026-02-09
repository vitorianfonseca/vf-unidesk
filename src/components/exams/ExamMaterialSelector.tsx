import { useState, useEffect } from 'react';
import { Folder, FolderOpen, File, ChevronRight, ChevronDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ExamMaterial {
  id: string;
  name: string;
  type: 'file' | 'folder';
  url?: string;
}

interface ResourceFile {
  id: string;
  name: string;
  url: string;
  type: string;
}

interface ResourceFolder {
  id: string;
  name: string;
  icon: string;
  color: string;
  parentId: string | null;
  files: ResourceFile[];
  subfolders: ResourceFolder[];
}

interface ExamMaterialSelectorProps {
  subjectId: string | null;
  selectedMaterials: ExamMaterial[];
  onSelectionChange: (materials: ExamMaterial[]) => void;
  language?: 'pt' | 'en';
}

export function ExamMaterialSelector({
  subjectId,
  selectedMaterials,
  onSelectionChange,
  language = 'pt',
}: ExamMaterialSelectorProps) {
  const [folders, setFolders] = useState<ResourceFolder[]>([]);
  const [rootFiles, setRootFiles] = useState<ResourceFile[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  // Load resources from localStorage (same as SubjectDetail)
  useEffect(() => {
    if (!subjectId) {
      setFolders([]);
      setRootFiles([]);
      return;
    }

    const savedFolders = localStorage.getItem(`resources-${subjectId}`);
    const savedRootFiles = localStorage.getItem(`resources-root-${subjectId}`);

    if (savedFolders) {
      try {
        setFolders(JSON.parse(savedFolders));
      } catch {
        setFolders([]);
      }
    } else {
      setFolders([]);
    }

    if (savedRootFiles) {
      try {
        setRootFiles(JSON.parse(savedRootFiles));
      } catch {
        setRootFiles([]);
      }
    } else {
      setRootFiles([]);
    }
  }, [subjectId]);

  const isSelected = (id: string) => selectedMaterials.some(m => m.id === id);

  const toggleSelection = (item: ExamMaterial) => {
    if (isSelected(item.id)) {
      onSelectionChange(selectedMaterials.filter(m => m.id !== item.id));
    } else {
      onSelectionChange([...selectedMaterials, item]);
    }
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const selectAllInFolder = (folder: ResourceFolder) => {
    const allItems: ExamMaterial[] = [];

    // Add folder itself
    allItems.push({ id: folder.id, name: folder.name, type: 'folder' });

    // Add all files in folder
    folder.files.forEach(file => {
      allItems.push({ id: file.id, name: file.name, type: 'file', url: file.url });
    });

    // Recursively add from subfolders
    const addFromSubfolders = (subfolders: ResourceFolder[]) => {
      subfolders.forEach(subfolder => {
        allItems.push({ id: subfolder.id, name: subfolder.name, type: 'folder' });
        subfolder.files.forEach(file => {
          allItems.push({ id: file.id, name: file.name, type: 'file', url: file.url });
        });
        addFromSubfolders(subfolder.subfolders);
      });
    };
    addFromSubfolders(folder.subfolders);

    // Merge with existing selections (avoiding duplicates)
    const existingIds = new Set(selectedMaterials.map(m => m.id));
    const newItems = allItems.filter(item => !existingIds.has(item.id));
    onSelectionChange([...selectedMaterials, ...newItems]);
  };

  const renderFolder = (folder: ResourceFolder, depth = 0) => {
    const expanded = expandedFolders.has(folder.id);
    const selected = isSelected(folder.id);

    return (
      <div key={folder.id} style={{ marginLeft: depth * 16 }}>
        <div
          className={cn(
            "flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-colors",
            selected ? "bg-primary/10" : "hover:bg-secondary/50"
          )}
        >
          <button
            className="p-0.5 hover:bg-secondary rounded"
            onClick={() => toggleFolder(folder.id)}
          >
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </button>

          <button
            className="flex items-center gap-2 flex-1 min-w-0"
            onClick={() => toggleSelection({ id: folder.id, name: folder.name, type: 'folder' })}
          >
            {expanded ? (
              <FolderOpen className="h-4 w-4 text-muted-foreground shrink-0" />
            ) : (
              <Folder className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <span className="text-sm truncate">{folder.name}</span>
          </button>

          <div className="flex items-center gap-1">
            {selected && (
              <Check className="h-4 w-4 text-primary" />
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => selectAllInFolder(folder)}
            >
              {language === 'pt' ? 'Tudo' : 'All'}
            </Button>
          </div>
        </div>

        {expanded && (
          <div className="mt-1">
            {folder.subfolders.map(subfolder => renderFolder(subfolder, depth + 1))}
            {folder.files.map(file => renderFile(file, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderFile = (file: ResourceFile, depth = 0) => {
    const selected = isSelected(file.id);

    return (
      <button
        key={file.id}
        className={cn(
          "w-full flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-colors text-left",
          selected ? "bg-primary/10" : "hover:bg-secondary/50"
        )}
        style={{ marginLeft: depth * 16 }}
        onClick={() => toggleSelection({ id: file.id, name: file.name, type: 'file', url: file.url })}
      >
        <File className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="text-sm truncate flex-1">{file.name}</span>
        {selected && <Check className="h-4 w-4 text-primary shrink-0" />}
      </button>
    );
  };

  if (!subjectId) {
    return (
      <div className="text-sm text-muted-foreground text-center py-4">
        {language === 'pt'
          ? 'Seleciona uma cadeira para ver os recursos disponíveis'
          : 'Select a subject to see available resources'}
      </div>
    );
  }

  if (folders.length === 0 && rootFiles.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-4">
        {language === 'pt'
          ? 'Esta cadeira não tem recursos. Adiciona ficheiros na página da cadeira.'
          : 'This subject has no resources. Add files in the subject page.'}
      </div>
    );
  }

  return (
    <div className="max-h-48 overflow-y-auto border border-border rounded-md p-2">
      {folders.map(folder => renderFolder(folder))}
      {rootFiles.map(file => renderFile(file))}
    </div>
  );
}

// Helper to save exam materials to localStorage
export function saveExamMaterials(examId: string, materials: ExamMaterial[]) {
  localStorage.setItem(`exam-materials-${examId}`, JSON.stringify(materials));
}

// Helper to load exam materials from localStorage
export function loadExamMaterials(examId: string): ExamMaterial[] {
  const saved = localStorage.getItem(`exam-materials-${examId}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [];
}

// Helper to delete exam materials from localStorage
export function deleteExamMaterials(examId: string) {
  localStorage.removeItem(`exam-materials-${examId}`);
}
