import { useMemo } from "react";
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

  // Pre-group events by date for O(1) lookup instead of O(n) filtering
  const eventsByDay = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>();

    // Process recurring events (by day of week)
    const recurringByDayOfWeek = new Map<number, ScheduleEvent[]>();
    syncedEvents.forEach(evt => {
      if (evt.recurring && evt.day !== undefined) {
        if (!recurringByDayOfWeek.has(evt.day)) {
          recurringByDayOfWeek.set(evt.day, []);
        }
        recurringByDayOfWeek.get(evt.day)!.push(evt);
      }
    });

    // Add recurring and non-recurring events for each day in month
    daysInMonth.forEach(date => {
      const dateKey = format(date, 'yyyy-MM-dd');
      const dayOfWeek = getDay(date);
      // Coluna do horário (0 = segunda). O domingo é a 6; antes caía na sexta.
      const adjustedDayIndex = (dayOfWeek + 6) % 7;

      const events: ScheduleEvent[] = [];

      // Add recurring events for this day of week
      const recurringEvents = recurringByDayOfWeek.get(adjustedDayIndex) || [];
      events.push(...recurringEvents);

      // Add non-recurring events for this specific date
      syncedEvents.forEach(evt => {
        if (evt.date && !evt.recurring && isSameDay(evt.date, date)) {
          events.push(evt);
        }
      });

      if (events.length > 0) {
        map.set(dateKey, events);
      }
    });

    return map;
  }, [syncedEvents, daysInMonth]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();

    tasks.forEach(task => {
      if (task.dueDate) {
        const dateKey = format(task.dueDate, 'yyyy-MM-dd');
        if (!map.has(dateKey)) {
          map.set(dateKey, []);
        }
        map.get(dateKey)!.push(task);
      }
    });

    return map;
  }, [tasks]);

  const getEventsForDay = (date: Date) => {
    return eventsByDay.get(format(date, 'yyyy-MM-dd')) || [];
  };

  const getTasksForDay = (date: Date) => {
    return tasksByDay.get(format(date, 'yyyy-MM-dd')) || [];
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
                "min-h-[140px] p-2 transition-all",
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
