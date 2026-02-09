import { useNavigate } from "react-router-dom";
import { Bell, FileText, ClipboardList } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpcomingExams } from "@/hooks/use-exams";
import { usePendingAssignments } from "@/hooks/use-assignments";
import { formatDistanceToNow } from "date-fns";
import { pt } from "date-fns/locale";

export function NotificationsDropdown() {
  const navigate = useNavigate();
  const { data: upcomingExams } = useUpcomingExams();
  const { data: pendingAssignments } = usePendingAssignments();

  // Filter to next 7 days
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const examsThisWeek = (upcomingExams ?? []).filter((exam) => {
    const examDate = new Date(exam.date);
    return examDate <= weekFromNow;
  });

  const assignmentsThisWeek = (pendingAssignments ?? []).filter((a) => {
    if (!a.due_date) return false;
    const dueDate = new Date(a.due_date);
    return dueDate <= weekFromNow;
  });

  const totalItems = examsThisWeek.length + assignmentsThisWeek.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative p-2.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary transition-all">
          <Bell className="h-5 w-5" strokeWidth={1.5} />
          {totalItems > 0 && (
            <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-primary rounded-full border-2 border-card" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="px-3 py-2">
          <p className="text-sm font-medium text-foreground">Notificacoes</p>
          <p className="text-xs text-muted-foreground">Proximos 7 dias</p>
        </div>
        <DropdownMenuSeparator />

        {totalItems === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            Sem notificacoes pendentes
          </div>
        ) : (
          <>
            {examsThisWeek.map((exam) => (
              <DropdownMenuItem
                key={exam.id}
                className="cursor-pointer px-3 py-2.5"
                onClick={() => navigate("/exames")}
              >
                <FileText className="h-4 w-4 mr-3 text-orange-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{exam.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Exame {formatDistanceToNow(new Date(exam.date), { addSuffix: true, locale: pt })}
                  </p>
                </div>
              </DropdownMenuItem>
            ))}

            {examsThisWeek.length > 0 && assignmentsThisWeek.length > 0 && (
              <DropdownMenuSeparator />
            )}

            {assignmentsThisWeek.map((assignment) => (
              <DropdownMenuItem
                key={assignment.id}
                className="cursor-pointer px-3 py-2.5"
                onClick={() => navigate("/trabalhos")}
              >
                <ClipboardList className="h-4 w-4 mr-3 text-blue-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{assignment.title}</p>
                  <p className="text-xs text-muted-foreground">
                    Entrega {assignment.due_date
                      ? formatDistanceToNow(new Date(assignment.due_date), { addSuffix: true, locale: pt })
                      : "sem data"}
                  </p>
                </div>
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
