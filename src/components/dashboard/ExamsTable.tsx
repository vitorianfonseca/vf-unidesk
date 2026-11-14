import { useMemo } from "react";
import { ArrowRight, GraduationCap, MoreHorizontal, Plus, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { useExams } from "@/hooks/use-exams";
import { useSubjects } from "@/hooks/use-subjects";
import { format, differenceInCalendarDays, parseISO } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

export function ExamsTable() {
  const { t, language } = useLanguage();
  const { exams, isLoading } = useExams();
  const { subjects = [] } = useSubjects();
  const navigate = useNavigate();

  // Optimized subject lookup with Map for O(1) instead of O(n)
  const subjectsMap = useMemo(() =>
    new Map(subjects.map(s => [s.id, s])),
    [subjects]
  );

  const getSubject = (subjectId: string | null) => {
    return subjectId ? subjectsMap.get(subjectId) : undefined;
  };

  // Memoize filtered/sorted exam lists to avoid recomputing on every render
  const displayExams = useMemo(() => {
    const upcoming = exams
      .filter(e => !e.is_completed && differenceInCalendarDays(parseISO(e.date), new Date()) >= 0)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 4);

    const completed = exams
      .filter(e => e.is_completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 2);

    return [...upcoming, ...completed];
  }, [exams]);

  if (isLoading) {
    return (
      <section className="animate-fade-in mt-8" style={{ animationDelay: "300ms", animationFillMode: "backwards" }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
            <h2 className="text-lg font-semibold text-foreground">{t('dashboard.examCalendar')}</h2>
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card shadow-sm flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  return (
    <section className="animate-fade-in mt-8" style={{ animationDelay: "300ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.examCalendar')}</h2>
        </div>
        <a href="/exames" onClick={(e) => { e.preventDefault(); navigate('/exames'); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAllMasc')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden overflow-x-auto">
        {displayExams.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <GraduationCap className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground text-center mb-4">
              {language === 'pt' ? 'Ainda não tens exames agendados' : 'No exams scheduled yet'}
            </p>
            <Button onClick={() => navigate('/exames')} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Exame' : 'Add Exam'}
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border/50">
                <TableHead className="text-muted-foreground font-medium">{t('exams.name')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('exams.course')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('exams.date')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('exams.time')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('exams.location')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('exams.status')}</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayExams.map((exam, index) => {
                const subject = getSubject(exam.subject_id);
                const examDate = parseISO(exam.date);

                return (
                  <TableRow
                    key={exam.id}
                    className="border-border/50 hover:bg-primary/[0.03] transition-colors duration-200"
                    style={{ animationDelay: `${400 + index * 50}ms` }}
                  >
                    <TableCell className="font-medium text-foreground">{exam.title}</TableCell>
                    <TableCell className="text-muted-foreground">{subject?.abbreviation || '—'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(examDate, 'dd MMM, yyyy', { locale: language === 'pt' ? pt : enUS })}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{format(examDate, 'HH:mm')}</TableCell>
                    <TableCell className="text-muted-foreground">{exam.room || '—'}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "font-medium text-xs",
                          exam.is_completed
                            ? "bg-success/20 text-success-foreground hover:bg-success/30"
                            : "bg-secondary text-foreground hover:bg-secondary/80"
                        )}
                      >
                        {exam.is_completed ? t('exams.completed') : t('exams.scheduled')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        aria-label="Abrir exames e trabalhos"
                        title="Abrir exames e trabalhos"
                        onClick={() => navigate('/trabalhos')}
                        className="p-1 rounded hover:bg-secondary transition-colors"
                      >
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </section>
  );
}
