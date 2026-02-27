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
    if (!evt.startTime || !evt.endTime) return 0.5;
    const [startH, startM] = evt.startTime.split(':').map(Number);
    const [endH, endM] = evt.endTime.split(':').map(Number);
    if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return 0.5;
    const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    return Math.max(0.5, durationMinutes / 60);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  return (
    <Card className="overflow-hidden flex flex-col">
      <div className="overflow-auto" style={{ maxHeight: 'calc(100vh - 250px)' }}>
        <div className="min-w-[800px]">
          {/* Header row with days — sticky so it stays visible while scrolling */}
          <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-border sticky top-0 z-20 bg-card">
            <div className="p-3 bg-muted/30" />
            {weekDays.map((day, index) => (
              <div
                key={index}
                className={cn(
                  "p-3 text-center border-l border-border cursor-pointer transition-colors bg-muted/30 hover:bg-muted/50"
                )}
                onClick={() => setSelectedDate(day)}
              >
                <div className="text-sm font-medium text-muted-foreground">
                  {t(`schedule.${dayKeys[index]}`)}
                </div>
                <div className="flex flex-col items-center mt-0.5 gap-0.5">
                  <span className={cn(
                    "text-xs flex items-center justify-center",
                    isToday(day)
                      ? "w-6 h-6 rounded-full bg-primary text-primary-foreground font-semibold text-xs"
                      : "text-muted-foreground"
                  )}>
                    {format(day, 'd', { locale: language === 'pt' ? pt : enUS })}
                  </span>
                  {!isToday(day) && (
                    <span className="text-xs text-muted-foreground/50">
                      {format(day, 'MMM', { locale: language === 'pt' ? pt : enUS })}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Time slots — 30-min rows */}
          {timeSlots.map((time) => {
            const isFullHour = time.endsWith(':00');
            return (
            <div key={time} className={cn("grid grid-cols-[80px_repeat(5,1fr)]", isFullHour ? "border-b border-border" : "border-b border-border/30")}>
              <div className={cn("text-right pr-3 bg-muted/30 flex items-start justify-end pt-1", isFullHour ? "text-xs text-muted-foreground min-h-[30px]" : "min-h-[30px]")}>
                {isFullHour ? time : <span className="text-xs text-muted-foreground/40">{time.slice(3)}</span>}
              </div>
              {weekDays.map((day, dayIndex) => {
                const classesStartingHere = getClassesStartsAt(dayIndex, time);
                const eventsStartingHere = getEventsStartingAt(dayIndex, time);
                const isEmpty = classesStartingHere.length === 0 && eventsStartingHere.length === 0;

                return (
                  <div
                    key={dayIndex}
                    className={cn(
                      "p-1 min-h-[30px] border-l border-border relative",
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
                      const isShort = duration <= 1;
                      return (
                        <div
                          key={cls.id}
                          draggable
                          onDragStart={(e) => onDragStart(e, cls)}
                          onClick={(e) => { e.stopPropagation(); onEventClick(cls); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-lg border-l-2 overflow-hidden cursor-grab active:cursor-grabbing transition-all z-10 hover:shadow-md group backdrop-blur-sm",
                            isShort ? "p-1.5" : "p-2",
                            colors.border
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            backgroundColor: `hsl(var(--event-${cls.category}-bg) / 0.55)`
                          }}
                        >
                          <div className="flex flex-col h-full min-h-0">
                            <div className="flex items-start justify-between gap-1 min-w-0">
                              <div className="flex items-center gap-1 min-w-0">
                                <GripVertical className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-50 transition-opacity" />
                                <span className="font-semibold text-sm leading-tight truncate">{cls.abbreviation || cls.title}</span>
                              </div>
                              {cls.classType && !isShort && (
                                <Badge variant="secondary" className="text-xs px-1.5 py-0 shrink-0">
                                  {t(`schedule.${cls.classType}`)}
                                </Badge>
                              )}
                            </div>
                            {isShort ? (
                              <div className="text-xs text-muted-foreground truncate mt-0.5">
                                {cls.location ? `${cls.location} · ` : ''}{cls.startTime}–{cls.endTime}
                              </div>
                            ) : (
                              <div className="mt-auto">
                                {cls.location && <div className="text-xs font-medium truncate">{cls.location}</div>}
                                <div className="text-xs text-muted-foreground">{cls.startTime} – {cls.endTime}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* Non-recurring events */}
                    {eventsStartingHere.map((evt) => {
                      const duration = getEventDuration(evt);
                      const colors = categoryColors[evt.category];
                      const isShort = duration <= 1;
                      return (
                        <div
                          key={evt.id}
                          draggable={!evt.isSynced}
                          onDragStart={(e) => !evt.isSynced && onDragStart(e, evt)}
                          onClick={(e) => { e.stopPropagation(); onEventClick(evt); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-lg border-l-2 overflow-hidden transition-all z-20 hover:shadow-md group backdrop-blur-sm",
                            isShort ? "p-1.5" : "p-2",
                            colors.border,
                            evt.isSynced ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            top: classesStartingHere.length > 0 ? `${classesStartingHere.length * 64}px` : undefined,
                            backgroundColor: `hsl(var(--event-${evt.category}-bg) / 0.15)`
                          }}
                        >
                          <div className="flex flex-col h-full min-h-0">
                            <div className="flex items-start justify-between gap-1 min-w-0">
                              <div className="flex items-center gap-1 min-w-0">
                                {!evt.isSynced && <GripVertical className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-50 transition-opacity" />}
                                {evt.isSynced && evt.category === 'exam' && <BookOpen className="h-3 w-3 shrink-0 text-muted-foreground" />}
                                {evt.isSynced && evt.category === 'delivery' && <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />}
                                <span className="font-semibold text-sm leading-tight truncate">{evt.title}</span>
                              </div>
                              {!isShort && (
                                <Badge className={cn("text-[10px] px-1.5 py-0 border-0 shrink-0", colors.badge)}>
                                  {t(`schedule.category${evt.category.charAt(0).toUpperCase() + evt.category.slice(1)}`)}
                                </Badge>
                              )}
                            </div>
                            {isShort ? (
                              <div className="text-xs text-muted-foreground truncate mt-0.5">
                                {evt.location ? `${evt.location} · ` : ''}{evt.startTime}–{evt.endTime}
                              </div>
                            ) : (
                              evt.location && (
                                <div className="mt-auto">
                                  <div className="text-xs text-muted-foreground truncate">{evt.location}</div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
          })}
        </div>
      </div>
    </Card>
  );
}
