import { useNavigate } from "react-router-dom";
import { Bell, FileText, ClipboardList, CheckCircle2, Clock, MinusCircle, Lightbulb } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpcomingExams } from "@/hooks/use-exams";
import { usePendingAssignments } from "@/hooks/use-assignments";
import { useNotifications } from "@/hooks/use-notifications";
import { formatDistanceToNow } from "date-fns";
import { pt } from "date-fns/locale";
import type { AppNotification } from "@/services/notifications.service";

const NOTIF_ICON: Record<string, React.ReactNode> = {
  ticket_resolved: <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />,
  ticket_in_progress: <Clock className="h-4 w-4 text-amber-500 shrink-0" />,
  ticket_not_planned: <MinusCircle className="h-4 w-4 text-slate-400 shrink-0" />,
  ticket_considering: <Lightbulb className="h-4 w-4 text-violet-500 shrink-0" />,
};

function NotificationItem({
  notif,
  onRead,
}: {
  notif: AppNotification;
  onRead: (id: string) => void;
}) {
  return (
    <DropdownMenuItem
      className="cursor-pointer px-3 py-2.5 bg-primary/5 focus:bg-primary/10"
      onClick={() => onRead(notif.id)}
    >
      {NOTIF_ICON[notif.type] ?? <Bell className="h-4 w-4 text-muted-foreground shrink-0" />}
      <div className="flex-1 min-w-0 ml-3">
        <p className="text-sm font-medium truncate">{notif.title}</p>
        {notif.message && (
          <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
        )}
        <p className="text-[11px] text-muted-foreground/60 mt-0.5">
          {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: pt })}
        </p>
      </div>
    </DropdownMenuItem>
  );
}

export function NotificationsDropdown() {
  const navigate = useNavigate();
  const { data: upcomingExams } = useUpcomingExams();
  const { data: pendingAssignments } = usePendingAssignments();
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const examsThisWeek = (upcomingExams ?? []).filter((exam) => {
    return new Date(exam.date) <= weekFromNow;
  });

  const assignmentsThisWeek = (pendingAssignments ?? []).filter((a) => {
    if (!a.due_date) return false;
    return new Date(a.due_date) <= weekFromNow;
  });

  const hasWeekItems = examsThisWeek.length > 0 || assignmentsThisWeek.length > 0;
  const totalItems = notifications.length + examsThisWeek.length + assignmentsThisWeek.length;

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
        <div className="px-3 py-2 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Notificações</p>
            <p className="text-xs text-muted-foreground">
              {notifications.length > 0
                ? `${notifications.length} não lida${notifications.length > 1 ? "s" : ""}`
                : "Próximos 7 dias"}
            </p>
          </div>
          {notifications.length > 1 && (
            <button
              onClick={markAllAsRead}
              className="text-xs text-primary hover:underline"
            >
              Marcar todas como lidas
            </button>
          )}
        </div>
        <DropdownMenuSeparator />

        {totalItems === 0 ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            Sem notificações pendentes
          </div>
        ) : (
          <>
            {notifications.map((notif) => (
              <NotificationItem key={notif.id} notif={notif} onRead={markAsRead} />
            ))}

            {notifications.length > 0 && hasWeekItems && <DropdownMenuSeparator />}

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
                    Entrega{" "}
                    {assignment.due_date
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
