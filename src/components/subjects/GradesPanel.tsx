import { useRef } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/useLanguage';
import { GradesTab, type GradesTabRef } from '@/components/subjects/GradesTab';

interface GradesPanelProps {
  subjectId: string;
}

/**
 * Thin per-subject wrapper around GradesTab: adds the header + "add" trigger
 * that GradesTab expects its host to provide (it only exposes openNewGrade()
 * via ref, it doesn't render its own persistent add button).
 */
export function GradesPanel({ subjectId }: GradesPanelProps) {
  const { language } = useLanguage();
  const gradesTabRef = useRef<GradesTabRef>(null);

  return (
    <div className="h-full flex flex-col">
      <div className="h-11 shrink-0 border-b border-border/40 bg-card flex items-center justify-end px-4">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1.5 text-xs"
          onClick={() => gradesTabRef.current?.openNewGrade()}
        >
          <Plus className="h-3.5 w-3.5" />
          {language === 'pt' ? 'Nova avaliação' : 'New grade'}
        </Button>
      </div>
      <GradesTab ref={gradesTabRef} subjectId={subjectId} />
    </div>
  );
}
