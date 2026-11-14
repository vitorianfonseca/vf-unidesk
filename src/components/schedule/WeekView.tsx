import { DragEvent, useMemo } from "react";
import { format, isToday, isSameDay } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { GripVertical, BookOpen, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useNow } from "@/hooks/use-now";
import { ScheduleEvent, timeSlots, categoryColors, dayKeys, cleanEventTitle } from "./types";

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
  onEventDoubleClick?: (event: ScheduleEvent) => void;
  onDragStart: (e: DragEvent, event: ScheduleEvent) => void;
  onDrop: (dayIndex: number, time: string) => void;
  isMobile?: boolean;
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
  onEventDoubleClick,
  onDragStart,
  onDrop,
  isMobile = false,
}: WeekViewProps) {
  const now = useNow();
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
    let durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    if (durationMinutes <= 0) durationMinutes += 24 * 60; // end time is next day (e.g. 21:00→00:00)
    return Math.max(0.5, durationMinutes / 60);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // Determine selected day index within weekDays for mobile
  const mobileDayIndex = useMemo(() => {
    const idx = weekDays.findIndex(d => isSameDay(d, selectedDate));
    return idx >= 0 ? idx : 0;
  }, [weekDays, selectedDate]);

  const handleMobilePrevDay = () => {
    if (mobileDayIndex > 0) setSelectedDate(weekDays[mobileDayIndex - 1]);
  };
  const handleMobileNextDay = () => {
    if (mobileDayIndex < weekDays.length - 1) setSelectedDate(weekDays[mobileDayIndex + 1]);
  };

  // ── MOBILE: single-day view ──────────────────────────────────────────────
  if (isMobile) {
    const dayIndex = mobileDayIndex;
    const day = weekDays[dayIndex];

    // Collect all events for this day across all time slots
    const dayEvents: Array<{ time: string; events: ScheduleEvent[] }> = [];
    timeSlots.forEach(time => {
      const classes = getClassesStartsAt(dayIndex, time);
      const events = getEventsStartingAt(dayIndex, time);
      if (classes.length > 0 || events.length > 0) {
        dayEvents.push({ time, events: [...classes, ...events] });
      }
    });

    return (
      <Card className="overflow-hidden flex flex-col">
        {/* Day picker header */}
        <div className="border-b border-border">
          {/* Day navigation row */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-border/50">
            <button
              onClick={handleMobilePrevDay}
              disabled={mobileDayIndex === 0}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-center">
              <p className="text-sm font-semibold text-foreground">
                {t(`schedule.${dayKeys[dayIndex]}`)}
              </p>
              <p className="text-xs text-muted-foreground">
                {format(day, 'dd MMM', { locale: language === 'pt' ? pt : enUS })}
              </p>
            </div>
            <button
              onClick={handleMobileNextDay}
              disabled={mobileDayIndex === weekDays.length - 1}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {/* Day chips */}
          <div className="flex overflow-x-auto px-2 py-2 gap-1 scrollbar-none">
            {weekDays.map((d, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedDate(d)}
                className={cn(
                  "flex flex-col items-center min-w-[44px] px-3 py-1.5 rounded-xl transition-colors shrink-0",
                  isSameDay(d, selectedDate)
                    ? "bg-primary text-primary-foreground"
                    : isToday(d)
                    ? "bg-secondary text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-secondary/80"
                )}
              >
                <span className="text-[10px] font-medium uppercase tracking-wide">
                  {t(`schedule.${dayKeys[idx]}`).slice(0, 3)}
                </span>
                <span className="text-sm font-semibold">
                  {format(d, 'd')}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Event list for the selected day */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 320px)' }}>
          {dayEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <p className="text-sm">{language === 'pt' ? 'Sem eventos neste dia' : 'No events today'}</p>
              <button
                onClick={() => onCellClick(dayIndex, '09:00')}
                className="mt-3 text-xs text-primary hover:underline"
              >
                + {language === 'pt' ? 'Adicionar evento' : 'Add event'}
              </button>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {dayEvents.map(({ events }) =>
                events.map((evt) => {
                  const duration = getEventDuration(evt);
                  const colors = categoryColors[evt.category];
                  return (
                    <div
                      key={evt.id}
                      onClick={() => onEventClick(evt)}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-xl border-l-2 active:opacity-70 transition-opacity",
                        colors.border
                      )}
                      style={{ backgroundColor: `hsl(var(--event-${evt.category}) / 0.12)` }}
                    >
                      <div className="text-xs text-muted-foreground pt-0.5 w-10 shrink-0">
                        {evt.startTime}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{cleanEventTitle(evt.title)}</p>
                        {evt.location && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{evt.location}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {evt.startTime} – {evt.endTime}
                          {duration > 0 && ` · ${Math.round(duration * 60)}min`}
                        </p>
                      </div>
                      {evt.isSynced && (
                        <div className="shrink-0 mt-0.5">
                          {evt.category === 'exam' && <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />}
                          {evt.category === 'delivery' && <FileText className="h-3.5 w-3.5 text-muted-foreground" />}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
              <button
                onClick={() => onCellClick(dayIndex, '09:00')}
                className="w-full py-3 text-sm text-muted-foreground hover:text-foreground border border-dashed border-border rounded-xl transition-colors"
              >
                + {language === 'pt' ? 'Adicionar evento' : 'Add event'}
              </button>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // ── DESKTOP: full week grid ──────────────────────────────────────────────
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowSlot = `${String(Math.floor(nowMinutes / 60)).padStart(2, '0')}:${nowMinutes % 60 < 30 ? '00' : '30'}`;
  const nowOffset = ((nowMinutes % 30) / 30) * 100;

  return (
    <div className="flex flex-col border-t hair">
      <div className="overflow-auto" style={{ maxHeight: 'calc(100vh - 150px)' }}>
        <div className="min-w-[900px]">
          {/* Header row with days — sticky so it stays visible while scrolling */}
          <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b hair sticky top-0 z-30 bg-background/85 backdrop-blur-md">
            <div />
            {weekDays.map((day, index) => (
              <div
                key={index}
                className="group/day cursor-pointer border-l hair px-3 pb-3 pt-4"
                onClick={() => setSelectedDate(day)}
              >
                <div className={cn("t-label", isToday(day) && "!text-[hsl(var(--ink))]")}>
                  {t(`schedule.${dayKeys[index]}`)}
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className={cn("t-num text-[40px] transition-transform duration-300 group-hover/day:-translate-y-0.5", !isToday(day) && "opacity-55")}>
                    {format(day, 'd')}
                  </span>
                  {isToday(day)
                    ? <span className="h-2 w-2 rounded-full bg-primary" aria-label={language === 'pt' ? 'Hoje' : 'Today'} />
                    : <span className="text-[12px] text-muted-foreground">{format(day, 'MMM', { locale: language === 'pt' ? pt : enUS })}</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Time slots — 30-min rows */}
          {timeSlots.map((time) => {
            const isFullHour = time.endsWith(':00');
            return (
            <div key={time} className={cn("grid grid-cols-[80px_repeat(7,1fr)]", isFullHour ? "border-b hair" : "border-b border-transparent")}>
              <div className="flex min-h-[30px] items-start justify-end pr-4 pt-1">
                {isFullHour && <span className="t-num text-[17px] opacity-70">{time}</span>}
              </div>
              {weekDays.map((_day, dayIndex) => {
                const classesStartingHere = getClassesStartsAt(dayIndex, time);
                const eventsStartingHere = getEventsStartingAt(dayIndex, time);
                const isEmpty = classesStartingHere.length === 0 && eventsStartingHere.length === 0;

                return (
                  <div
                    key={dayIndex}
                    className={cn(
                      "p-1 min-h-[30px] border-l hair relative transition-colors",
                      draggedEvent && "hover:bg-primary/15",
                      isEmpty && "hover:bg-[hsl(var(--ink)/0.04)]"
                    )}
                    onDragOver={handleDragOver}
                    onDrop={() => onDrop(dayIndex, time)}
                    onClick={() => isEmpty && onCellClick(dayIndex, time)}
                  >
                    {nowSlot === time && isToday(_day) && (
                      <span aria-hidden className="pointer-events-none absolute inset-x-0 z-[25] flex items-center" style={{ top: `${nowOffset}%` }}>
                        <i className="-ml-1 h-2 w-2 rounded-full bg-[hsl(var(--ink))]" />
                        <i className="h-px flex-1 bg-[hsl(var(--ink))]" />
                      </span>
                    )}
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
                          onDoubleClick={(e) => { e.stopPropagation(); onEventDoubleClick?.(cls); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-[12px] border-l-[3px] overflow-hidden cursor-grab active:cursor-grabbing transition-transform duration-300 ease-out z-10 hover:-translate-y-0.5 group",
                            isShort ? "p-1.5" : "p-2",
                            colors.border
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            backgroundColor: 'hsl(var(--background))',
                            backgroundImage: `linear-gradient(hsl(var(--event-${cls.category}) / 0.26), hsl(var(--event-${cls.category}) / 0.26))`
                          }}
                        >
                          <div className="flex flex-col h-full min-h-0">
                            <div className="flex items-start justify-between gap-1 min-w-0">
                              <div className="flex items-center gap-1 min-w-0">
                                <GripVertical className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-50 transition-opacity" />
                                <span className={cn("truncate", isShort ? "text-sm font-semibold leading-tight" : "t-thin text-[24px] leading-none")}>{cls.abbreviation || cls.title}</span>
                              </div>
                              {cls.classType && !isShort && (
                                <span className="shrink-0 text-[11px] text-[hsl(var(--ink)/0.7)]">{t(`schedule.${cls.classType}`)}</span>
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
                          onDoubleClick={(e) => { e.stopPropagation(); if (!evt.isSynced) onEventDoubleClick?.(evt); }}
                          className={cn(
                            "absolute left-1 right-1 rounded-[12px] border-l-[3px] overflow-hidden transition-transform duration-300 ease-out z-20 hover:-translate-y-0.5 group",
                            isShort ? "p-1.5" : "p-2",
                            colors.border,
                            evt.isSynced ? "" : "cursor-grab active:cursor-grabbing"
                          )}
                          style={{
                            height: `calc(${duration * 60}px - 8px)`,
                            top: classesStartingHere.length > 0 ? `${classesStartingHere.length * 64}px` : undefined,
                            backgroundColor: 'hsl(var(--background))',
                            backgroundImage: `linear-gradient(hsl(var(--event-${evt.category}) / 0.08), hsl(var(--event-${evt.category}) / 0.08))`
                          }}
                        >
                          <div className="flex flex-col h-full min-h-0">
                            <div className="flex items-start justify-between gap-1 min-w-0">
                              <div className="flex items-center gap-1 min-w-0">
                                {!evt.isSynced && <GripVertical className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-50 transition-opacity" />}
                                {evt.isSynced && evt.category === 'exam' && <BookOpen className="h-3 w-3 shrink-0 text-muted-foreground" />}
                                {evt.isSynced && evt.category === 'delivery' && <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />}
                                <span className="font-semibold text-sm leading-tight truncate">{evt.abbreviation || evt.title}</span>
                              </div>
                              {!isShort && (
                                <span className="shrink-0 text-[11px] text-muted-foreground">{t(`schedule.category${evt.category.charAt(0).toUpperCase() + evt.category.slice(1)}`)}</span>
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
    </div>
  );
}
