import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLanguage } from "@/hooks/useLanguage";
import { useAcademicEvents } from "@/hooks/useAcademicEvents";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar, ChevronLeft, ChevronRight, Plus, Trash2, CheckSquare, GripVertical, Pencil, CalendarDays, LayoutGrid, FileText, BookOpen } from "lucide-react";
import { useState, useCallback, DragEvent, useMemo } from "react";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isToday, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ClassType = 'theoretical' | 'practical' | 'lab';
type EventCategory = 'class' | 'exam' | 'delivery' | 'meeting' | 'personal' | 'other';

interface ScheduleEvent {
  id: string;
  title: string;
  abbreviation?: string;
  description?: string;
  location?: string;
  category: EventCategory;
  classType?: ClassType;
  date?: Date;
  day?: number; // 0-4 for Monday-Friday (for recurring classes)
  startTime: string;
  endTime: string;
  recurring?: boolean;
  isSynced?: boolean; // Events synced from exams/assignments
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
}

// Schedule events are now managed dynamically - no hardcoded data

const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

const categoryColors: Record<EventCategory, { bg: string; border: string; badge: string }> = {
  class: { bg: 'bg-event-class-bg', border: 'border-event-class', badge: 'bg-event-class text-white' },
  exam: { bg: 'bg-event-exam-bg', border: 'border-event-exam', badge: 'bg-event-exam text-white' },
  delivery: { bg: 'bg-event-delivery-bg', border: 'border-event-delivery', badge: 'bg-event-delivery text-white' },
  meeting: { bg: 'bg-event-meeting-bg', border: 'border-event-meeting', badge: 'bg-event-meeting text-white' },
  personal: { bg: 'bg-event-personal-bg', border: 'border-event-personal', badge: 'bg-event-personal text-white' },
  other: { bg: 'bg-event-other-bg', border: 'border-event-other', badge: 'bg-event-other text-foreground' },
};

const Schedule = () => {
  const { t, language } = useLanguage();
  const { exams, assignments } = useAcademicEvents();
  
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Convert exams and assignments to schedule events
  const syncedEvents = useMemo(() => {
    const examEvents: ScheduleEvent[] = exams
      .filter(exam => exam.status === 'upcoming')
      .map(exam => ({
        id: `synced-exam-${exam.id}`,
        title: `${exam.abbreviation} - ${language === 'pt' ? 'Exame' : 'Exam'}`,
        abbreviation: exam.abbreviation,
        description: exam.subject,
        location: exam.location,
        category: 'exam' as EventCategory,
        date: new Date(exam.date),
        startTime: exam.time,
        endTime: (() => {
          const [hours, minutes] = exam.time.split(':').map(Number);
          return `${String(hours + 2).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        })(),
        recurring: false,
        isSynced: true,
      }));

    const assignmentEvents: ScheduleEvent[] = assignments
      .filter(a => a.status !== 'submitted' && a.status !== 'completed')
      .map(assignment => ({
        id: `synced-assign-${assignment.id}`,
        title: assignment.title,
        abbreviation: assignment.subject.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3),
        description: `${assignment.subject}: ${assignment.description}`,
        category: 'delivery' as EventCategory,
        date: new Date(assignment.dueDate),
        startTime: '23:59',
        endTime: '23:59',
        recurring: false,
        isSynced: true,
      }));

    return [...events, ...examEvents, ...assignmentEvents];
  }, [events, exams, assignments, language]);

  // View state
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Dialog states
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  // Form states
  const [eventForm, setEventForm] = useState<{
    title: string;
    abbreviation: string;
    description: string;
    location: string;
    category: EventCategory;
    classType: ClassType;
    startTime: string;
    endTime: string;
    day: number;
    recurring: boolean;
  }>({
    title: '',
    abbreviation: '',
    description: '',
    location: '',
    category: 'other',
    classType: 'theoretical',
    startTime: '09:00',
    endTime: '11:00',
    day: 0,
    recurring: false,
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Drag state
  const [draggedEvent, setDraggedEvent] = useState<ScheduleEvent | null>(null);

  // Get tasks for selected date
  const tasksForSelectedDate = tasks.filter(t => t.dueDate && isSameDay(t.dueDate, selectedDate));

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));
  const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const;

  // Get recurring classes (cadeiras) for a specific day and time
  const getClassesStartsAt = (dayIndex: number, time: string) => {
    return syncedEvents.filter(evt => 
      evt.category === 'class' && evt.recurring && evt.day === dayIndex && evt.startTime === time
    );
  };

  // Get non-recurring events for a specific day and time
  const getEventsStartingAt = (dayIndex: number, time: string) => {
    const targetDate = weekDays[dayIndex];
    return syncedEvents.filter(evt => 
      evt.date && !evt.recurring && isSameDay(evt.date, targetDate) && evt.startTime === time
    );
  };

  const getEventDuration = (evt: ScheduleEvent) => {
    const startHour = parseInt(evt.startTime.split(':')[0]);
    const endHour = parseInt(evt.endTime.split(':')[0]);
    return Math.max(1, endHour - startHour);
  };

  // Reset form
  const resetForm = () => {
    setEventForm({
      title: '',
      abbreviation: '',
      description: '',
      location: '',
      category: 'other',
      classType: 'theoretical',
      startTime: '09:00',
      endTime: '11:00',
      day: 0,
      recurring: false,
    });
  };

  // Open dialog for new event
  const openNewEventDialog = (dayIndex?: number, time?: string) => {
    setEditingEvent(null);
    resetForm();
    if (dayIndex !== undefined && time) {
      setEventForm(prev => ({
        ...prev,
        day: dayIndex,
        startTime: time,
        endTime: `${parseInt(time.split(':')[0]) + 1}:00`,
      }));
    }
    setIsEventDialogOpen(true);
  };

  // Open dialog for editing event
  const openEditEvent = (evt: ScheduleEvent) => {
    // Don't allow editing synced events - redirect user to the source page
    if (evt.isSynced) {
      if (evt.category === 'exam') {
        toast.info(language === 'pt' ? 'Para editar este exame, acede à página de Exames' : 'To edit this exam, go to the Exams page');
      } else if (evt.category === 'delivery') {
        toast.info(language === 'pt' ? 'Para editar este trabalho, acede à página de Trabalhos' : 'To edit this assignment, go to the Assignments page');
      }
      return;
    }
    
    setEditingEvent(evt);
    setEventForm({
      title: evt.title,
      abbreviation: evt.abbreviation || '',
      description: evt.description || '',
      location: evt.location || '',
      category: evt.category,
      classType: evt.classType || 'theoretical',
      startTime: evt.startTime,
      endTime: evt.endTime,
      day: evt.day ?? 0,
      recurring: evt.recurring || false,
    });
    setIsEventDialogOpen(true);
  };

  // Save event (add or update)
  const saveEvent = () => {
    if (!eventForm.title.trim()) return;

    if (editingEvent) {
      // Update existing
      setEvents(events.map(e => e.id === editingEvent.id ? {
        ...e,
        title: eventForm.title,
        abbreviation: eventForm.abbreviation || undefined,
        description: eventForm.description || undefined,
        location: eventForm.location || undefined,
        category: eventForm.category,
        classType: eventForm.category === 'class' ? eventForm.classType : undefined,
        startTime: eventForm.startTime,
        endTime: eventForm.endTime,
        day: eventForm.recurring ? eventForm.day : undefined,
        date: !eventForm.recurring ? selectedDate : undefined,
        recurring: eventForm.recurring,
      } : e));
      toast.success(language === 'pt' ? 'Evento atualizado' : 'Event updated');
    } else {
      // Add new
      const newEvent: ScheduleEvent = {
        id: Date.now().toString(),
        title: eventForm.title,
        abbreviation: eventForm.abbreviation || undefined,
        description: eventForm.description || undefined,
        location: eventForm.location || undefined,
        category: eventForm.category,
        classType: eventForm.category === 'class' ? eventForm.classType : undefined,
        startTime: eventForm.startTime,
        endTime: eventForm.endTime,
        day: eventForm.recurring ? eventForm.day : undefined,
        date: !eventForm.recurring ? selectedDate : undefined,
        recurring: eventForm.recurring,
      };
      setEvents([...events, newEvent]);
      toast.success(language === 'pt' ? 'Evento adicionado' : 'Event added');
    }

    setIsEventDialogOpen(false);
    setEditingEvent(null);
    resetForm();
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
    toast.success(language === 'pt' ? 'Evento removido' : 'Event removed');
    setIsEventDialogOpen(false);
  };

  // Task handlers
  const addTask = () => {
    if (newTaskTitle.trim()) {
      setTasks([...tasks, {
        id: Date.now().toString(),
        title: newTaskTitle,
        completed: false,
        dueDate: selectedDate,
      }]);
      setNewTaskTitle('');
      setIsTaskDialogOpen(false);
      toast.success(language === 'pt' ? 'Tarefa adicionada' : 'Task added');
    }
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Drag and drop
  const handleEventDragStart = (e: DragEvent, evt: ScheduleEvent) => {
    setDraggedEvent(evt);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleEventDrop = useCallback((dayIndex: number, time: string) => {
    if (draggedEvent) {
      const duration = getEventDuration(draggedEvent);
      setEvents(prev => prev.map(e => 
        e.id === draggedEvent.id 
          ? { 
              ...e, 
              day: e.recurring ? dayIndex : e.day,
              date: !e.recurring ? weekDays[dayIndex] : e.date,
              startTime: time, 
              endTime: `${parseInt(time.split(':')[0]) + duration}:00` 
            }
          : e
      ));
      setDraggedEvent(null);
      toast.success(language === 'pt' ? 'Evento movido' : 'Event moved');
    }
  }, [draggedEvent, weekDays, language]);

  const handleCellDrop = (dayIndex: number, time: string) => {
    if (draggedEvent) handleEventDrop(dayIndex, time);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const eventsForSelectedDate = syncedEvents.filter(e => e.date && isSameDay(e.date, selectedDate) && !e.recurring);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{t('schedule.title')}</h1>
            <p className="text-muted-foreground mt-1">{t('schedule.subtitle')}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Toggle */}
            <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as 'week' | 'month')}>
              <ToggleGroupItem value="week" aria-label={t('schedule.weekView')} className="gap-1.5">
                <LayoutGrid className="h-4 w-4" />
                {t('schedule.weekView')}
              </ToggleGroupItem>
              <ToggleGroupItem value="month" aria-label={t('schedule.monthView')} className="gap-1.5">
                <CalendarDays className="h-4 w-4" />
                {t('schedule.monthView')}
              </ToggleGroupItem>
            </ToggleGroup>

            <div className="h-6 w-px bg-border mx-1" />

            {/* Navigation */}
            <Button variant="outline" size="icon" onClick={() => viewMode === 'week' ? setCurrentWeek(subWeeks(currentWeek, 1)) : setCurrentMonth(subMonths(currentMonth, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => { setCurrentWeek(new Date()); setCurrentMonth(new Date()); setSelectedDate(new Date()); }} className="gap-2">
              <Calendar className="h-4 w-4" />
              {t('schedule.today')}
            </Button>
            <Button variant="outline" size="icon" onClick={() => viewMode === 'week' ? setCurrentWeek(addWeeks(currentWeek, 1)) : setCurrentMonth(addMonths(currentMonth, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>

            <div className="h-6 w-px bg-border mx-1" />

            {/* Tasks Panel Button */}
            <Sheet open={isTasksPanelOpen} onOpenChange={setIsTasksPanelOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <CheckSquare className="h-4 w-4" />
                  {t('schedule.openTasks')}
                  {tasksForSelectedDate.length > 0 && (
                    <Badge variant="secondary" className="ml-1">{tasksForSelectedDate.length}</Badge>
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
                    <Button size="sm" className="gap-1" onClick={() => setIsTaskDialogOpen(true)}>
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
                          <Checkbox checked={task.completed} onCheckedChange={() => toggleTask(task.id)} />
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
                            onClick={() => deleteTask(task.id)}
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
                            <Checkbox checked={task.completed} onCheckedChange={() => toggleTask(task.id)} />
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
                              onClick={() => deleteTask(task.id)}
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

            {/* Add Event Button */}
            <Button onClick={() => openNewEventDialog()} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Week View */}
      {viewMode === 'week' && (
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

                    const handleCellClick = () => {
                      if (isEmpty) {
                        setSelectedDate(weekDays[dayIndex]);
                        openNewEventDialog(dayIndex, time);
                      }
                    };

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
                        onDrop={() => handleCellDrop(dayIndex, time)}
                        onClick={handleCellClick}
                      >
                        {/* Classes (recurring) */}
                        {classesStartingHere.map((cls) => {
                          const duration = getEventDuration(cls);
                          const colors = categoryColors[cls.category];
                          return (
                            <div
                              key={cls.id}
                              draggable
                              onDragStart={(e) => handleEventDragStart(e, cls)}
                              onClick={(e) => { e.stopPropagation(); openEditEvent(cls); }}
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
                              onDragStart={(e) => !evt.isSynced && handleEventDragStart(e, evt)}
                              onClick={(e) => { e.stopPropagation(); openEditEvent(evt); }}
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
      )}
      {/* Month View - Apple Calendar Style */}
      {viewMode === 'month' && (() => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
        const startDayOfWeek = getDay(monthStart);
        // Adjust for Monday start (0=Mon, 6=Sun)
        const adjustedStartDay = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
        
        // Get events for a specific day
        const getEventsForDay = (date: Date) => {
          const dayOfWeek = getDay(date);
          const adjustedDayIndex = dayOfWeek === 0 ? 4 : dayOfWeek - 1; // Mon=0, Tue=1, etc.
          
          // Recurring events for this day of week
          const recurringEvents = syncedEvents.filter(e => e.recurring && e.day === adjustedDayIndex);
          // Non-recurring events for this specific date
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
                    onClick={() => {
                      setSelectedDate(day);
                      setIsDayDetailOpen(true);
                    }}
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
      })()}

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-schedule-class" />
          <span className="text-sm text-muted-foreground">{language === 'pt' ? 'Aulas' : 'Classes'}</span>
        </div>
        {(Object.keys(categoryColors) as EventCategory[]).map(cat => (
          <div key={cat} className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded", `bg-event-${cat}`)} />
            <span className="text-sm text-muted-foreground">{t(`schedule.category${cat.charAt(0).toUpperCase() + cat.slice(1)}`)}</span>
          </div>
        ))}
      </div>

      {/* Event Dialog - Unified for all event types including classes */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingEvent ? t('schedule.editEvent') : t('schedule.addEvent')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('schedule.eventTitle')}</Label>
                <Input
                  placeholder={t('schedule.eventTitle')}
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('schedule.abbreviation')}</Label>
                <Input
                  placeholder="Ex: AM1"
                  value={eventForm.abbreviation}
                  onChange={(e) => setEventForm({ ...eventForm, abbreviation: e.target.value })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>{t('schedule.category')}</Label>
              <Select value={eventForm.category} onValueChange={(v) => setEventForm({ ...eventForm, category: v as EventCategory })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="class">{t('schedule.categoryClass')}</SelectItem>
                  <SelectItem value="exam">{t('schedule.categoryExam')}</SelectItem>
                  <SelectItem value="delivery">{t('schedule.categoryDelivery')}</SelectItem>
                  <SelectItem value="meeting">{t('schedule.categoryMeeting')}</SelectItem>
                  <SelectItem value="personal">{t('schedule.categoryPersonal')}</SelectItem>
                  <SelectItem value="other">{t('schedule.categoryOther')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {eventForm.category === 'class' && (
              <div className="space-y-2">
                <Label>{t('schedule.type')}</Label>
                <Select value={eventForm.classType} onValueChange={(v) => setEventForm({ ...eventForm, classType: v as ClassType })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="theoretical">{t('schedule.theoretical')}</SelectItem>
                    <SelectItem value="practical">{t('schedule.practical')}</SelectItem>
                    <SelectItem value="lab">{t('schedule.lab')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>{t('schedule.location')}</Label>
              <Input
                placeholder={language === 'pt' ? 'Ex: Anf. I, Sala 2.3' : 'Ex: Room 2.3'}
                value={eventForm.location}
                onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>{t('schedule.description')}</Label>
              <Input
                placeholder={language === 'pt' ? 'Descrição opcional' : 'Optional description'}
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('schedule.startTime')}</Label>
                <Select value={eventForm.startTime} onValueChange={(v) => setEventForm({ ...eventForm, startTime: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map(ts => <SelectItem key={ts} value={ts}>{ts}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('schedule.endTime')}</Label>
                <Select value={eventForm.endTime} onValueChange={(v) => setEventForm({ ...eventForm, endTime: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map(ts => <SelectItem key={ts} value={ts}>{ts}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="recurring"
                checked={eventForm.recurring}
                onCheckedChange={(checked) => setEventForm({ ...eventForm, recurring: checked === true })}
              />
              <Label htmlFor="recurring" className="font-normal">{t('schedule.recurring')}</Label>
            </div>

            {eventForm.recurring && (
              <div className="space-y-2">
                <Label>{t('schedule.dayOfWeek')}</Label>
                <Select value={eventForm.day.toString()} onValueChange={(v) => setEventForm({ ...eventForm, day: parseInt(v) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dayKeys.map((key, idx) => (
                      <SelectItem key={key} value={idx.toString()}>{t(`schedule.${key}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {!eventForm.recurring && (
              <p className="text-sm text-muted-foreground">
                {t('schedule.selectDate')}: {format(selectedDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
              </p>
            )}

            <div className="flex gap-2 justify-between">
              {editingEvent && (
                <Button variant="destructive" onClick={() => deleteEvent(editingEvent.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('schedule.delete')}
                </Button>
              )}
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                  {t('schedule.cancel')}
                </Button>
                <Button onClick={saveEvent}>
                  {t('schedule.save')}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Task Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('schedule.addTask')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder={t('schedule.taskTitle')}
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
            />
            <p className="text-sm text-muted-foreground">
              {t('schedule.selectDate')}: {format(selectedDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>
                {t('schedule.cancel')}
              </Button>
              <Button onClick={addTask}>
                {t('schedule.save')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Day Detail Dialog */}
      <Dialog open={isDayDetailOpen} onOpenChange={setIsDayDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: language === 'pt' ? pt : enUS })}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {/* Events for this day */}
            {(() => {
              const dayOfWeek = getDay(selectedDate);
              const adjustedDayIndex = dayOfWeek === 0 ? 4 : dayOfWeek - 1;
              const recurringEvents = syncedEvents.filter(e => e.recurring && e.day === adjustedDayIndex);
              const nonRecurringEvents = syncedEvents.filter(e => e.date && isSameDay(e.date, selectedDate) && !e.recurring);
              const dayEvents = [...recurringEvents, ...nonRecurringEvents].sort((a, b) => a.startTime.localeCompare(b.startTime));
              const dayTasks = tasks.filter(t => t.dueDate && isSameDay(t.dueDate, selectedDate));

              return (
                <>
                  {dayEvents.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-muted-foreground">{language === 'pt' ? 'Eventos' : 'Events'}</h4>
                      {dayEvents.map((evt) => {
                        const colors = categoryColors[evt.category];
                        return (
                          <div
                            key={evt.id}
                            onClick={() => { openEditEvent(evt); if (!evt.isSynced) setIsDayDetailOpen(false); }}
                            className={cn(
                              "p-3 rounded-lg cursor-pointer hover:opacity-80 transition-opacity backdrop-blur-sm border-l-2",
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
                            onCheckedChange={() => toggleTask(task.id)}
                          />
                          <span className={cn("flex-1", task.completed && "line-through text-muted-foreground")}>
                            {task.title}
                          </span>
                          <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)}>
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
                </>
              );
            })()}

            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => { setIsDayDetailOpen(false); openNewEventDialog(); }}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Adicionar Evento' : 'Add Event'}
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => { setIsDayDetailOpen(false); setIsTaskDialogOpen(true); }}>
                <CheckSquare className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Adicionar Tarefa' : 'Add Task'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Schedule;