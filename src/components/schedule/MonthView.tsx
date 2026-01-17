import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameDay } from "date-fns";
import { CheckSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ScheduleEvent, Task, categoryColors } from "./types";

interface MonthViewProps {
  currentMonth: Date;
  selectedDate: Date;
  language: string;
  syncedEvents: ScheduleEvent[];
  tasks: Task[];
  onDayClick: (day: Date) => void;
}

export function MonthView({
  currentMonth,
  selectedDate,
  language,
  syncedEvents,
  tasks,
  onDayClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDayOfWeek = getDay(monthStart);
  const adjustedStartDay = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

  const getEventsForDay = (date: Date) => {
    const dayOfWeek = getDay(date);
    const adjustedDayIndex = dayOfWeek === 0 ? 4 : dayOfWeek - 1;
    const recurringEvents = syncedEvents.filter(e => e.recurring && e.day === adjustedDayIndex);
    const nonRecurringEvents = syncedEvents.filter(e => e.date && isSameDay(e.date, date) && !e.recurring);
    return [...recurringEvents, ...nonRecurringEvents];
  };

  const getTasksForDay = (date: Date) => {
    return tasks.filter(t => t.dueDate && isSameDay(t.dueDate, date));
  };

  const weekDayLabels = language === 'pt'
    ? ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <Card className="overflow-hidden border-border/50">
      {/* Week day headers */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/30">
        {weekDayLabels.map((day, idx) => (
          <div key={idx} className="py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {/* Empty cells for days before month starts */}
        {Array.from({ length: adjustedStartDay }).map((_, idx) => (
          <div key={`empty-${idx}`} className="bg-muted/10 min-h-[140px] border-b border-r border-border/40" />
        ))}

        {/* Days of the month */}
        {daysInMonth.map((day, idx) => {
          const dayEvents = getEventsForDay(day);
          const dayTasks = getTasksForDay(day);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDay = isToday(day);
          const isWeekend = getDay(day) === 0 || getDay(day) === 6;
          const isLastRow = idx >= daysInMonth.length - 7;
          const isLastCol = (adjustedStartDay + idx + 1) % 7 === 0;

          return (
            <div
              key={day.toISOString()}
              onClick={() => onDayClick(day)}
              className={cn(
                "min-h-[140px] p-2 cursor-pointer transition-all",
                "border-b border-r border-border/40",
                isLastRow && "border-b-0",
                isLastCol && "border-r-0",
                isWeekend && !isTodayDay && !isSelected && "bg-muted/20",
                !isWeekend && !isTodayDay && !isSelected && "bg-card hover:bg-muted/30",
                isTodayDay && !isSelected && "bg-primary/5",
                isSelected && "bg-primary/10 ring-1 ring-inset ring-primary/30"
              )}
            >
              {/* Day number */}
              <div className="flex items-center justify-end mb-2">
                <span className={cn(
                  "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                  isTodayDay && "bg-primary text-primary-foreground",
                  isSelected && !isTodayDay && "bg-foreground text-background font-bold",
                  !isTodayDay && !isSelected && "text-foreground"
                )}>
                  {format(day, 'd')}
                </span>
              </div>

              {/* Events list */}
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((evt) => {
                  const colors = categoryColors[evt.category];
                  return (
                    <div
                      key={evt.id}
                      className={cn(
                        "text-[11px] px-2 py-0.5 rounded truncate font-medium",
                        colors.bg,
                        "border-l-2",
                        colors.border
                      )}
                      title={`${evt.title} (${evt.startTime} - ${evt.endTime})`}
                    >
                      {evt.abbreviation || evt.title}
                    </div>
                  );
                })}

                {/* Tasks indicator */}
                {dayTasks.length > 0 && dayEvents.length < 3 && (
                  <div className="text-[11px] px-2 py-0.5 rounded bg-event-delivery-bg text-event-delivery truncate font-medium flex items-center gap-1">
                    <CheckSquare className="h-3 w-3" />
                    {dayTasks.length}
                  </div>
                )}

                {/* More indicator */}
                {(dayEvents.length > 3 || (dayEvents.length === 3 && dayTasks.length > 0)) && (
                  <div className="text-[10px] text-muted-foreground font-medium">
                    +{dayEvents.length - 3 + (dayTasks.length > 0 ? 1 : 0)} {language === 'pt' ? 'mais' : 'more'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
