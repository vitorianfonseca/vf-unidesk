import { format, isSameDay } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { Plus, Trash2, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Task } from "./types";

interface TasksPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  tasks: Task[];
  language: string;
  t: (key: string) => string;
  onAddTaskClick: () => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function TasksPanel({
  open,
  onOpenChange,
  selectedDate,
  tasks,
  language,
  t,
  onAddTaskClick,
  onToggleTask,
  onDeleteTask,
}: TasksPanelProps) {
  const tasksForSelectedDate = tasks.filter(task => task.dueDate && isSameDay(task.dueDate, selectedDate));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2">
          <CheckSquare className="h-4 w-4" />
          <span className="hidden sm:inline">{t('schedule.openTasks')}</span>
          {tasksForSelectedDate.length > 0 && (
            <Badge variant="secondary" className="ml-0 sm:ml-1">{tasksForSelectedDate.length}</Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[400px] sm:w-[450px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            {t('schedule.tasksPanel')}
          </SheetTitle>
        </SheetHeader>
        <div className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {format(selectedDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
            </p>
            <Button size="sm" className="gap-1" onClick={onAddTaskClick}>
              <Plus className="h-4 w-4" />
              {t('schedule.addTask')}
            </Button>
          </div>

          {tasksForSelectedDate.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center">
              {t('schedule.noTasksForDay')}
            </p>
          ) : (
            <div className="space-y-2">
              {tasksForSelectedDate.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border border-border",
                    task.completed ? "bg-muted/30" : "bg-muted/50"
                  )}
                >
                  <Checkbox checked={task.completed} onCheckedChange={() => onToggleTask(task.id)} />
                  <div className="flex-1">
                    <span className={cn("font-medium", task.completed && "line-through text-muted-foreground")}>
                      {task.title}
                    </span>
                  </div>
                  <Badge variant={task.completed ? "secondary" : "outline"} className="text-xs">
                    {task.completed ? t('schedule.completed') : t('schedule.pending')}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => onDeleteTask(task.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* All Tasks Section */}
          <div className="mt-6 pt-4 border-t border-border">
            <h4 className="font-medium text-foreground mb-3">{t('schedule.tasks')}</h4>
            {tasks.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">
                {t('schedule.noTasks')}
              </p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-lg border border-border text-sm",
                      task.completed ? "bg-muted/30" : "bg-muted/50"
                    )}
                  >
                    <Checkbox checked={task.completed} onCheckedChange={() => onToggleTask(task.id)} />
                    <div className="flex-1 min-w-0">
                      <span className={cn("font-medium truncate block", task.completed && "line-through text-muted-foreground")}>
                        {task.title}
                      </span>
                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          {format(task.dueDate, 'PP', { locale: language === 'pt' ? pt : enUS })}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive hover:text-destructive shrink-0"
                      onClick={() => onDeleteTask(task.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
