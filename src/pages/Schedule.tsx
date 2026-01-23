import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLanguage } from "@/hooks/useLanguage";
import { useExams } from "@/hooks/use-exams";
import { useAssignments } from "@/hooks/use-assignments";
import { useSubjects } from "@/hooks/use-subjects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar, ChevronLeft, ChevronRight, Plus, CalendarDays, LayoutGrid } from "lucide-react";
import { useState, useCallback, DragEvent, useMemo } from "react";
import { format, startOfWeek, addDays, addWeeks, subWeeks, addMonths, subMonths, parseISO, differenceInDays } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  WeekView,
  MonthView,
  EventDialog,
  TasksPanel,
  DayDetailDialog,
  ScheduleEvent,
  Task,
  EventFormData,
  EventCategory,
  categoryColors,
  defaultEventForm,
} from "@/components/schedule";

const Schedule = () => {
  const { t, language } = useLanguage();
  const { exams } = useExams();
  const { assignments } = useAssignments();
  const { subjects = [] } = useSubjects();

  // Helper to get subject info
  const getSubject = (subjectId: string | null) => {
    return subjects.find(s => s.id === subjectId);
  };

  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Convert exams and assignments to schedule events
  const syncedEvents = useMemo(() => {
    const examEvents: ScheduleEvent[] = exams
      .filter(exam => !exam.is_completed && differenceInDays(parseISO(exam.date), new Date()) >= 0)
      .map(exam => {
        const examDate = parseISO(exam.date);
        const subject = getSubject(exam.subject_id);
        const time = format(examDate, 'HH:mm');
        const [hours, minutes] = time.split(':').map(Number);
        const duration = exam.duration || 120; // Default 2 hours
        const endHours = hours + Math.floor(duration / 60);
        const endMinutes = minutes + (duration % 60);

        return {
          id: `synced-exam-${exam.id}`,
          title: `${subject?.abbreviation || exam.title.slice(0, 3).toUpperCase()} - ${language === 'pt' ? 'Exame' : 'Exam'}`,
          abbreviation: subject?.abbreviation || exam.title.slice(0, 3).toUpperCase(),
          description: exam.title,
          location: exam.room || undefined,
          category: 'exam' as EventCategory,
          date: examDate,
          startTime: time,
          endTime: `${String(endHours).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`,
          recurring: false,
          isSynced: true,
        };
      });

    const assignmentEvents: ScheduleEvent[] = assignments
      .filter(a => a.status !== 'completed' && a.due_date)
      .map(assignment => {
        const subject = getSubject(assignment.subject_id);
        return {
          id: `synced-assign-${assignment.id}`,
          title: assignment.title,
          abbreviation: subject?.abbreviation || assignment.title.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3),
          description: assignment.description || undefined,
          category: 'delivery' as EventCategory,
          date: parseISO(assignment.due_date!),
          startTime: '23:59',
          endTime: '23:59',
          recurring: false,
          isSynced: true,
        };
      });

    return [...events, ...examEvents, ...assignmentEvents];
  }, [events, exams, assignments, language, subjects]);

  // View state
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(false);

  // Dialog states
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  // Form states
  const [eventForm, setEventForm] = useState<EventFormData>(defaultEventForm);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Drag state
  const [draggedEvent, setDraggedEvent] = useState<ScheduleEvent | null>(null);

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));

  // Reset form
  const resetForm = () => {
    setEventForm(defaultEventForm);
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

  const getEventDuration = (evt: ScheduleEvent) => {
    const startHour = parseInt(evt.startTime.split(':')[0]);
    const endHour = parseInt(evt.endTime.split(':')[0]);
    return Math.max(1, endHour - startHour);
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

  const handleCellClick = (dayIndex: number, time: string) => {
    setSelectedDate(weekDays[dayIndex]);
    openNewEventDialog(dayIndex, time);
  };

  const handleMonthDayClick = (day: Date) => {
    setSelectedDate(day);
    setIsDayDetailOpen(true);
  };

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

            {/* Tasks Panel */}
            <TasksPanel
              open={isTasksPanelOpen}
              onOpenChange={setIsTasksPanelOpen}
              selectedDate={selectedDate}
              tasks={tasks}
              language={language}
              t={t}
              onAddTaskClick={() => setIsTaskDialogOpen(true)}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
            />

            {/* Add Event Button */}
            <Button onClick={() => openNewEventDialog()} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Week View */}
      {viewMode === 'week' && (
        <WeekView
          weekDays={weekDays}
          language={language}
          t={t}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          syncedEvents={syncedEvents}
          draggedEvent={draggedEvent}
          onCellClick={handleCellClick}
          onEventClick={openEditEvent}
          onDragStart={handleEventDragStart}
          onDrop={handleEventDrop}
        />
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <MonthView
          currentMonth={currentMonth}
          selectedDate={selectedDate}
          language={language}
          syncedEvents={syncedEvents}
          tasks={tasks}
          onDayClick={handleMonthDayClick}
        />
      )}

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

      {/* Event Dialog */}
      <EventDialog
        open={isEventDialogOpen}
        onOpenChange={setIsEventDialogOpen}
        editingEvent={editingEvent}
        eventForm={eventForm}
        setEventForm={setEventForm}
        selectedDate={selectedDate}
        language={language}
        t={t}
        onSave={saveEvent}
        onDelete={deleteEvent}
      />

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
      <DayDetailDialog
        open={isDayDetailOpen}
        onOpenChange={setIsDayDetailOpen}
        selectedDate={selectedDate}
        syncedEvents={syncedEvents}
        tasks={tasks}
        language={language}
        onEventClick={openEditEvent}
        onAddEventClick={() => openNewEventDialog()}
        onAddTaskClick={() => setIsTaskDialogOpen(true)}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
      />
    </DashboardLayout>
  );
};

export default Schedule;
