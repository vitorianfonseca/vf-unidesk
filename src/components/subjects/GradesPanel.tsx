import { GradesTab } from '@/components/subjects/GradesTab';

interface GradesPanelProps {
  subjectId: string;
}

/** As classificações de uma cadeira, dentro do detalhe da cadeira. */
export function GradesPanel({ subjectId }: GradesPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <GradesTab subjectId={subjectId} />
    </div>
  );
}
