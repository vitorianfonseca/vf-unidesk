import { useMemo } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameDay } from "date-fns";
import { CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScheduleEvent, Task } from "./types";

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
    <div className="border-t hair">
      <div className="grid grid-cols-7 border-b hair">
        {weekDayLabels.map((day, idx) => (
          <div key={idx} className="t-label px-3 py-3">{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {Array.from({ length: adjustedStartDay }).map((_, idx) => (
          <div key={`empty-${idx}`} className="min-h-[132px] border-b border-r hair" />
        ))}

        {daysInMonth.map((day, idx) => {
          const dayEvents = getEventsForDay(day);
          const dayTasks = getTasksForDay(day);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDay = isToday(day);
          const isLastCol = (adjustedStartDay + idx + 1) % 7 === 0;

          return (
            <button
              type="button"
              key={day.toISOString()}
              onClick={() => onDayClick(day)}
              className={cn(
                "group relative flex min-h-[132px] flex-col border-b border-r hair p-3 text-left transition-colors duration-200 hover:bg-[hsl(var(--ink)/0.04)]",
                isLastCol && "border-r-0",
              )}
            >
              {isSelected && <span aria-hidden className="brackets !inset-1.5"><i /></span>}
              <span className="mb-2 flex items-baseline gap-1.5">
                <span className={cn("t-num text-[30px] transition-transform duration-300 group-hover:-translate-y-0.5", !isTodayDay && dayEvents.length === 0 && "opacity-45")}>
                  {format(day, 'd')}
                </span>
                {isTodayDay && <span className="h-2 w-2 rounded-full bg-primary" />}
              </span>

              <span className="flex w-full flex-col gap-1">
                {dayEvents.slice(0, 3).map((evt) => (
                  <span
                    key={evt.id}
                    className={cn("block truncate border-l-[3px] pl-2 text-[12px] font-medium text-[hsl(var(--ink))]", evt.category === 'class' ? "border-primary" : "border-[hsl(var(--ink))]")}
                    title={`${evt.title} (${evt.startTime} - ${evt.endTime})`}
                  >
                    {evt.abbreviation || evt.title}
                  </span>
                ))}

                {dayTasks.length > 0 && dayEvents.length < 3 && (
                  <span className="flex items-center gap-1 pl-[11px] text-[12px] text-muted-foreground">
                    <CheckSquare className="h-3 w-3" />
                    {dayTasks.length}
                  </span>
                )}

                {(dayEvents.length > 3 || (dayEvents.length === 3 && dayTasks.length > 0)) && (
                  <span className="pl-[11px] text-[11px] text-muted-foreground">
                    +{dayEvents.length - 3 + (dayTasks.length > 0 ? 1 : 0)} {language === 'pt' ? 'mais' : 'more'}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
