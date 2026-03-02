import { File, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResourceFiles } from '@/hooks/use-resource-folders';

export interface ExamMaterial {
  id: string;
  name: string;
  type: 'file';
  url?: string;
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
  const { data: files = [], isLoading } = useResourceFiles(subjectId ?? '');

  const isSelected = (id: string) => selectedMaterials.some(m => m.id === id);

  const toggleSelection = (item: ExamMaterial) => {
    if (isSelected(item.id)) {
      onSelectionChange(selectedMaterials.filter(m => m.id !== item.id));
    } else {
      onSelectionChange([...selectedMaterials, item]);
    }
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-4">
        {language === 'pt'
          ? 'Esta cadeira não tem recursos. Adiciona ficheiros na página da cadeira.'
          : 'This subject has no resources. Add files in the subject page.'}
      </div>
    );
  }

  return (
    <div className="max-h-48 overflow-y-auto border border-border rounded-md p-2 space-y-0.5">
      {files.map(file => {
        const selected = isSelected(file.id);
        return (
          <button
            key={file.id}
            type="button"
            className={cn(
              'w-full flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-colors text-left',
              selected ? 'bg-primary/10' : 'hover:bg-secondary/50'
            )}
            onClick={() => toggleSelection({ id: file.id, name: file.name, type: 'file', url: file.url })}
          >
            <File className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-sm truncate flex-1">{file.name}</span>
            {selected && <Check className="h-4 w-4 text-primary shrink-0" />}
          </button>
        );
      })}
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
