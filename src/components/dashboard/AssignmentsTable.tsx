import { useMemo } from "react";
import { ArrowRight, ClipboardList, MoreHorizontal, Plus, Loader2 } from "lucide-react";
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
import { useAssignments } from "@/hooks/use-assignments";
import { useSubjects } from "@/hooks/use-subjects";
import { format, differenceInCalendarDays, parseISO } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import type { Assignment } from "@/types/subjects";

export function AssignmentsTable() {
  const { t, language } = useLanguage();
  const { assignments, isLoading } = useAssignments();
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

  // Trabalhos sem data não entram nas listas ordenadas por prazo:
  // não é possível calcular dias em falta nem ordená-los.
  const withDueDate = assignments.filter(
    (a): a is Assignment & { due_date: string } => a.due_date !== null
  );

  // Get upcoming assignments sorted by due date
  const upcomingAssignments = withDueDate
    .filter(a => !a.is_completed && differenceInCalendarDays(parseISO(a.due_date), new Date()) >= 0)
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 4);

  // Get completed assignments
  const completedAssignments = withDueDate
    .filter(a => a.is_completed)
    .sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime())
    .slice(0, 2);

  const displayAssignments = [...upcomingAssignments, ...completedAssignments];

  if (isLoading) {
    return (
      <section className="animate-fade-in mt-8" style={{ animationDelay: "450ms", animationFillMode: "backwards" }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
            <h2 className="text-lg font-semibold text-foreground">{t('dashboard.assignments')}</h2>
          </div>
        </div>
        <div className="rounded-xl border border-border/50 bg-card shadow-sm flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  return (
    <section className="animate-fade-in mt-8" style={{ animationDelay: "450ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <ClipboardList className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.assignments')}</h2>
        </div>
        <a href="/trabalhos" onClick={(e) => { e.preventDefault(); navigate('/trabalhos'); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAllMasc')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden overflow-x-auto">
        {displayAssignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground text-center mb-4">
              {language === 'pt' ? 'Ainda não tens trabalhos agendados' : 'No assignments scheduled yet'}
            </p>
            <Button onClick={() => navigate('/trabalhos')} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Trabalho' : 'Add Assignment'}
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border/50">
                <TableHead className="text-muted-foreground font-medium">{t('assignments.name')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('assignments.course')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('assignments.dueDate')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('assignments.type')}</TableHead>
                <TableHead className="text-muted-foreground font-medium">{t('assignments.status')}</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayAssignments.map((assignment, index) => {
                const subject = getSubject(assignment.subject_id);
                const dueDate = parseISO(assignment.due_date);
                const daysUntilDue = differenceInCalendarDays(dueDate, new Date());

                return (
                  <TableRow
                    key={assignment.id}
                    className="border-border/50 hover:bg-primary/[0.03] transition-colors duration-200"
                    style={{ animationDelay: `${550 + index * 50}ms` }}
                  >
                    <TableCell className="font-medium text-foreground">{assignment.title}</TableCell>
                    <TableCell className="text-muted-foreground">{subject?.abbreviation || '—'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(dueDate, 'dd MMM, yyyy', { locale: language === 'pt' ? pt : enUS })}
                    </TableCell>
                    <TableCell className="text-muted-foreground capitalize">{assignment.type || '—'}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "font-medium text-xs",
                          assignment.is_completed
                            ? "bg-success/20 text-success-foreground hover:bg-success/30"
                            : daysUntilDue <= 3 && daysUntilDue >= 0
                            ? "bg-destructive/20 text-destructive-foreground hover:bg-destructive/30"
                            : "bg-secondary text-foreground hover:bg-secondary/80"
                        )}
                      >
                        {assignment.is_completed
                          ? t('assignments.completed')
                          : daysUntilDue <= 3 && daysUntilDue >= 0
                          ? t('assignments.urgent')
                          : t('assignments.pending')
                        }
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
