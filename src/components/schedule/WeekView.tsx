import { DragEvent, useMemo } from "react";
import { format, isToday, isSameDay } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { GripVertical, BookOpen, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ScheduleEvent, timeSlots, categoryColors, dayKeys } from "./types";

interface WeekViewProps {
  weekDays: Date[];
  language: string;
  t: (key: string) => string;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  syncedEvents: ScheduleEvent[];
  draggedEvent: ScheduleEvent | null;
  onCellClick: (dayIndex: number, time: string) => void;
  onEventClick: (event: ScheduleEvent) => void;
  onDragStart: (e: DragEvent, event: ScheduleEvent) => void;
  onDrop: (dayIndex: number, time: string) => void;
}

export function WeekView({
  weekDays,
  language,
  t,
  selectedDate,
  setSelectedDate,
  syncedEvents,
  draggedEvent,
  onCellClick,
  onEventClick,
  onDragStart,
  onDrop,
}: WeekViewProps) {
  // Pre-compute event positions for O(1) lookup instead of O(n) filtering
  const eventsByPosition = useMemo(() => {
    const classMap = new Map<string, ScheduleEvent[]>();
    const eventMap = new Map<string, ScheduleEvent[]>();

    syncedEvents.forEach(evt => {
      if (evt.category === 'class' && evt.recurring && evt.day !== undefined) {
        // Recurring classes indexed by day and time
        const key = `${evt.day}-${evt.startTime}`;
        if (!classMap.has(key)) classMap.set(key, []);
        classMap.get(key)!.push(evt);
      } else if (evt.date && !evt.recurring) {
        // Non-recurring events indexed by date and time
        weekDays.forEach((weekDay, dayIndex) => {
          if (isSameDay(evt.date!, weekDay)) {
            const key = `${dayIndex}-${evt.startTime}`;
            if (!eventMap.has(key)) eventMap.set(key, []);
            eventMap.get(key)!.push(evt);
          }
        });
      }
    });

    return { classMap, eventMap };
  }, [syncedEvents, weekDays]);

  const getClassesStartsAt = (dayIndex: number, time: string) => {
    return eventsByPosition.classMap.get(`${dayIndex}-${time}`) || [];
  };

  const getEventsStartingAt = (dayIndex: number, time: string) => {
    return eventsByPosition.eventMap.get(`${dayIndex}-${time}`) || [];
  };

  const getEventDuration = (evt: ScheduleEvent) => {
    const startHour = parseInt(evt.startTime.split(':')[0]);
    const endHour = parseInt(evt.endTime.split(':')[0]);
    return Math.max(1, endHour - startHour);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header row with days */}
          <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-border">
            <div className="p-3 bg-muted/30" />
            {weekDays.map((day, index) => (
              <div
                key={index}
                className={cn(
                  "p-3 text-center border-l border-border cursor-pointer hover:bg-muted/30 transition-colors",
                  isToday(day) && "bg-primary/5",
                  isSameDay(day, selectedDate) && "bg-primary/10"
                )}
                onClick={() => setSelectedDate(day)}
              >
                <div className="text-sm font-medium text-foreground">
                  {t(`schedule.${dayKeys[index]}`)}
                </div>
                <div className={cn(
                  "text-xs mt-0.5",
                  isToday(day) ? "text-foreground font-medium" : "text-muted-foreground"
                )}>
                  {format(day, 'd MMM', { locale: language === 'pt' ? pt : enUS })}
                </div>
              </div>
            ))}
          </div>

          {/* Time slots */}
          {timeSlots.map((time) => (
            <div key={time} className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-border last:border-b-0">
              <div className="p-2 text-xs text-muted-foreground text-right pr-3 bg-muted/30">
                {time}
              </div>
              {weekDays.map((day, dayIndex) => {
                const classesStartingHere = getClassesStartsAt(dayIndex, time);
                const eventsStartingHere = getEventsStartingAt(dayIndex, time);
                const isEmpty = classesStartingHere.length === 0 && eventsStartingHere.length === 0;

                return (
                  <div
                    key={dayIndex}
                    className={cn(
                      "p-1 min-h-[60px] border-l border-border relative",
                      isToday(weekDays[dayIndex]) && "bg-primary/5",
                      draggedEvent && "hover:bg-muted/50 transition-colors",
                      isEmpty && "cursor-pointer hover:bg-muted/30"
                    )}
                    onDragOver={handleDragOver}
                    onDrop={() => onDrop(dayIndex, time)}
                    onClick={() => isEmpty && onCellClick(dayIndex, time)}
                  >
                    {/* Classes (recurring) */}
                    {classesStartingHere.map((cls) => {
                      const duration = getEventDuration(cls);
                      const colors = categoryColors[cls.category];
                      return (
                        <div
                          key={cls.id}
                          draggable
                          onDragStart={(e) => onDragStart(e, cls)}
                          onClick={(e) => { e.stopPropagation(); onEventClick(cls); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-lg border-l-2 p-2 cursor-grab active:cursor-grabbing transition-all z-10 hover:shadow-md group backdrop-blur-sm",
                            colors.border
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            backgroundColor: `hsl(var(--event-${cls.category}-bg) / 0.5)`
                          }}
                        >
                          <div className="flex flex-col h-full">
                            <div className="flex items-start justify-between gap-1">
                              <div className="flex items-center gap-1">
                                <GripVertical className="h-3 w-3 opacity-0 group-hover:opacity-50 transition-opacity" />
                                <span className="font-semibold text-sm leading-tight">{cls.abbreviation || cls.title}</span>
                              </div>
                              {cls.classType && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {t(`schedule.${cls.classType}`)}
                                </Badge>
                              )}
                            </div>
                            <div className="mt-auto">
                              {cls.location && <div className="text-xs font-medium">{cls.location}</div>}
                              <div className="text-xs text-muted-foreground">{cls.startTime} - {cls.endTime}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Non-recurring events */}
                    {eventsStartingHere.map((evt) => {
                      const duration = getEventDuration(evt);
                      const colors = categoryColors[evt.category];
                      return (
                        <div
                          key={evt.id}
                          draggable={!evt.isSynced}
                          onDragStart={(e) => !evt.isSynced && onDragStart(e, evt)}
                          onClick={(e) => { e.stopPropagation(); onEventClick(evt); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-lg border-l-2 p-2 transition-all z-20 hover:shadow-md group backdrop-blur-sm",
                            colors.border,
                            evt.isSynced ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            top: classesStartingHere.length > 0 ? `${classesStartingHere.length * 64}px` : undefined,
                            backgroundColor: `hsl(var(--event-${evt.category}-bg) / 0.5)`
                          }}
                        >
                          <div className="flex flex-col h-full">
                            <div className="flex items-start justify-between gap-1">
                              <div className="flex items-center gap-1">
                                {!evt.isSynced && <GripVertical className="h-3 w-3 opacity-0 group-hover:opacity-50 transition-opacity" />}
                                {evt.isSynced && evt.category === 'exam' && <BookOpen className="h-3 w-3 text-muted-foreground" />}
                                {evt.isSynced && evt.category === 'delivery' && <FileText className="h-3 w-3 text-muted-foreground" />}
                                <span className="font-semibold text-sm leading-tight">{evt.title}</span>
                              </div>
                              <Badge className={cn("text-[10px] px-1.5 py-0 border-0", colors.badge)}>
                                {t(`schedule.category${evt.category.charAt(0).toUpperCase() + evt.category.slice(1)}`)}
                              </Badge>
                            </div>
                            {evt.location && (
                              <div className="mt-auto">
                                <div className="text-xs text-muted-foreground">{evt.location}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
