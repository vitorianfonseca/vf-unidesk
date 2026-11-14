import { format, getDay, isSameDay } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { Calendar, Plus, CheckSquare, Trash2, BookOpen, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ScheduleEvent, Task, categoryColors } from "./types";

interface DayDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  syncedEvents: ScheduleEvent[];
  tasks: Task[];
  language: string;
  onEventClick: (event: ScheduleEvent) => void;
  onAddEventClick: () => void;
  onAddTaskClick: () => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function DayDetailDialog({
  open,
  onOpenChange,
  selectedDate,
  syncedEvents,
  tasks,
  language,
  onEventClick,
  onAddEventClick,
  onAddTaskClick,
  onToggleTask,
  onDeleteTask,
}: DayDetailDialogProps) {
  const dayOfWeek = getDay(selectedDate);
  // Coluna do horário (0 = segunda … 6 = domingo), a mesma convenção de `evt.day`.
  const adjustedDayIndex = (dayOfWeek + 6) % 7;
  const recurringEvents = syncedEvents.filter(e => e.recurring && e.day === adjustedDayIndex);
  const nonRecurringEvents = syncedEvents.filter(e => e.date && isSameDay(e.date, selectedDate) && !e.recurring);
  const dayEvents = [...recurringEvents, ...nonRecurringEvents].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const dayTasks = tasks.filter(t => t.dueDate && isSameDay(t.dueDate, selectedDate));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" onInteractOutside={() => {}}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: language === 'pt' ? pt : enUS })}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {dayEvents.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground">{language === 'pt' ? 'Eventos' : 'Events'}</h4>
              {dayEvents.map((evt) => {
                const colors = categoryColors[evt.category];
                return (
                  <div
                    key={evt.id}
                    onClick={() => { onEventClick(evt); if (!evt.isSynced) onOpenChange(false); }}
                    className={cn(
                      "p-3 rounded-lg hover:opacity-80 transition-opacity border-l-2",
                      colors.border
                    )}
                    style={{ backgroundColor: `hsl(var(--event-${evt.category}-bg) / 0.5)` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {evt.isSynced && evt.category === 'exam' && <BookOpen className="h-4 w-4 text-muted-foreground" />}
                        {evt.isSynced && evt.category === 'delivery' && <FileText className="h-4 w-4 text-muted-foreground" />}
                        <span className="font-medium text-foreground">{evt.title}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{evt.startTime} - {evt.endTime}</span>
                    </div>
                    {evt.location && (
                      <p className="text-sm text-muted-foreground mt-1">{evt.location}</p>
                    )}
                    {evt.isSynced && (
                      <p className="text-xs text-muted-foreground mt-1 italic">
                        {evt.category === 'exam'
                          ? (language === 'pt' ? 'Sincronizado de Exames' : 'Synced from Exams')
                          : (language === 'pt' ? 'Sincronizado de Trabalhos' : 'Synced from Assignments')
                        }
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {dayTasks.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-muted-foreground">{language === 'pt' ? 'Tarefas' : 'Tasks'}</h4>
              {dayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                >
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => onToggleTask(task.id)}
                  />
                  <span className={cn("flex-1", task.completed && "line-through text-muted-foreground")}>
                    {task.title}
                  </span>
                  <Button variant="ghost" size="icon" onClick={() => onDeleteTask(task.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {dayEvents.length === 0 && dayTasks.length === 0 && (
            <p className="text-center text-muted-foreground py-4">
              {language === 'pt' ? 'Nenhum evento ou tarefa para este dia' : 'No events or tasks for this day'}
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => { onOpenChange(false); onAddEventClick(); }}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Evento' : 'Add Event'}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => { onOpenChange(false); onAddTaskClick(); }}>
              <CheckSquare className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Tarefa' : 'Add Task'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
