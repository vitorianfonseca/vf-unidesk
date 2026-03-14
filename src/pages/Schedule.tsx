import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLanguage } from "@/hooks/useLanguage";
import { useIsMobile } from "@/hooks/use-mobile";
import { useExams } from "@/hooks/use-exams";
import { useAssignments } from "@/hooks/use-assignments";
import { useSubjects } from "@/hooks/use-subjects";
import { useAcademicEvents, useCreateAcademicEvent, useUpdateAcademicEvent, useDeleteAcademicEvent } from "@/hooks/use-academic-events";
import type { EventType } from "@/services/academic-events.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar, ChevronLeft, ChevronRight, Plus, CalendarDays, LayoutGrid } from "lucide-react";
import { useState, useCallback, DragEvent, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, startOfWeek, addDays, addWeeks, subWeeks, addMonths, subMonths, parseISO, differenceInDays } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { logger } from '@/lib/logger';
import { useConfirmDialog } from '@/hooks/use-confirm-dialog';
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
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { confirm, confirmDialogJsx } = useConfirmDialog();
  const { exams } = useExams();
  const { assignments } = useAssignments();
  const { subjects = [] } = useSubjects();
  const { events: academicEvents } = useAcademicEvents();
  const createEventMutation = useCreateAcademicEvent();
  const updateEventMutation = useUpdateAcademicEvent();
  const deleteEventMutation = useDeleteAcademicEvent();

  // Helper to get subject info - optimized with Map for O(1) lookup
  const subjectsMap = useMemo(() =>
    new Map(subjects.map(s => [s.id, s])),
    [subjects]
  );

  const getSubject = useCallback((subjectId: string | null) => {
    return subjectId ? subjectsMap.get(subjectId) : undefined;
  }, [subjectsMap]);

  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [localEvents, setLocalEvents] = useState<ScheduleEvent[]>([]); // Only for non-persisted events
  const [tasks, setTasks] = useState<Task[]>([]);

  // Convert academic events from database to ScheduleEvent format
  const persistedEvents = useMemo((): ScheduleEvent[] => {
    return academicEvents.map(event => {
      const startDate = parseISO(event.start_time);
      const endDate = parseISO(event.end_time);
      return {
        id: event.id,
        title: event.title,
        abbreviation: event.abbreviation || event.title.slice(0, 3).toUpperCase(),
        description: event.description || undefined,
        location: event.location || undefined,
        category: (event.event_type as EventCategory) || 'other',
        date: startDate,
        startTime: format(startDate, 'HH:mm'),
        endTime: format(endDate, 'HH:mm'),
        recurring: event.is_recurring || false,
        day: event.is_recurring ? startDate.getDay() : undefined,
        isPersisted: true,
      };
    });
  }, [academicEvents]);

  // Combined events: local (non-persisted) + persisted from database
  const events = useMemo(() => [...localEvents, ...persistedEvents], [localEvents, persistedEvents]);

  // Convert exams and assignments to schedule events - optimized with separate memos
  const examEvents = useMemo((): ScheduleEvent[] => {
    return exams
      .filter(exam => !exam.is_completed && differenceInDays(parseISO(exam.date), new Date()) >= 0)
      .map(exam => {
        const examDate = parseISO(exam.date);
        const subject = getSubject(exam.subject_id);
        const time = format(examDate, 'HH:mm');
        const [hours, minutes] = time.split(':').map(Number);
        const duration = exam.duration || 120; // Default 2 hours
        const totalEndMinutes = minutes + (duration % 60);
        const endHours = hours + Math.floor(duration / 60) + Math.floor(totalEndMinutes / 60);
        const endMinutes = totalEndMinutes % 60;

        return {
          id: `synced-exam-${exam.id}`,
          title: `${subject?.abbreviation || exam.title.slice(0, 3).toUpperCase()} - ${language === 'pt' ? 'Exame' : 'Exam'}`,
          abbreviation: subject?.abbreviation || exam.title.slice(0, 3).toUpperCase(),
          description: exam.title,
          location: exam.room || undefined,
          category: 'exam' as EventCategory,
          date: examDate,
          startTime: time,
          endTime: `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`,
          recurring: false,
          isSynced: true,
        };
      });
  }, [exams, getSubject, language]);

  const assignmentEvents = useMemo((): ScheduleEvent[] => {
    return assignments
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
  }, [assignments, getSubject]);

  const syncedEvents = useMemo(() =>
    [...events, ...examEvents, ...assignmentEvents],
    [events, examEvents, assignmentEvents]
  );

  // View state
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isTasksPanelOpen, setIsTasksPanelOpen] = useState(false);

  // Dialog states
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isDayDetailOpen, setIsDayDetailOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [isEventViewMode, setIsEventViewMode] = useState(false);

  // Form states
  const [eventForm, setEventForm] = useState<EventFormData>(defaultEventForm);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Drag state
  const [draggedEvent, setDraggedEvent] = useState<ScheduleEvent | null>(null);

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  // Reset form
  const resetForm = () => {
    setEventForm(defaultEventForm);
  };

  // Open dialog for new event
  const openNewEventDialog = (dayIndex?: number, time?: string) => {
    setEditingEvent(null);
    resetForm();
    if (dayIndex !== undefined && time) {
      const startHour = parseInt(time.split(':')[0]);
      const nextHour = startHour + 1;
      const endTime = nextHour >= 24 ? '00:00' : `${String(nextHour).padStart(2, '0')}:00`;
      setEventForm(prev => ({ ...prev, day: dayIndex, startTime: time, endTime }));
    }
    setIsEventDialogOpen(true);
  };

  // Open event in view mode (on click from calendar)
  const openViewEvent = (evt: ScheduleEvent) => {
    setEditingEvent(evt);
    if (!evt.isSynced) {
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
    }
    setIsEventViewMode(true);
    setIsEventDialogOpen(true);
  };

  // Open event directly in edit mode (double-click shortcut)
  const openEditDirectly = (evt: ScheduleEvent) => {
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
    setIsEventViewMode(false);
    setIsEventDialogOpen(true);
  };

  // Switch from view mode to edit mode
  const switchToEditMode = () => {
    setIsEventViewMode(false);
  };

  // Save event (add or update) - now persists to database
  const saveEvent = async () => {
    if (!eventForm.title.trim()) return;

    // Calculate start and end times based on form data
    const eventDate = eventForm.recurring
      ? (() => {
          // For recurring, use the next occurrence of the selected day
          const today = new Date();
          const daysUntil = (eventForm.day - today.getDay() + 7) % 7;
          return addDays(today, daysUntil);
        })()
      : selectedDate;

    const [startHours, startMinutes] = eventForm.startTime.split(':').map(Number);
    const [endHours, endMinutes] = eventForm.endTime.split(':').map(Number);

    const startTime = new Date(eventDate);
    startTime.setHours(startHours, startMinutes, 0, 0);

    const endTime = new Date(eventDate);
    endTime.setHours(endHours, endMinutes, 0, 0);
    // 00:00 means "next-day midnight" — advance by one day so end > start
    if (endHours === 0 && endMinutes === 0) {
      endTime.setDate(endTime.getDate() + 1);
    }

    const eventData = {
      title: eventForm.title,
      abbreviation: eventForm.abbreviation || null,
      description: eventForm.description || null,
      location: eventForm.location || null,
      event_type: eventForm.category as EventType,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      is_recurring: eventForm.recurring,
      recurrence_rule: eventForm.recurring ? `BYDAY=${['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][eventForm.day]}` : null,
      subject_id: null, // Could be linked to a subject in the future
    };

    try {
      if (editingEvent && (editingEvent as any).isPersisted) {
        // Update existing persisted event
        await updateEventMutation.mutateAsync({ id: editingEvent.id, updates: eventData });
        toast.success(language === 'pt' ? 'Evento atualizado' : 'Event updated');
      } else if (editingEvent) {
        // Update local event (convert to persisted)
        setLocalEvents(localEvents.filter(e => e.id !== editingEvent.id));
        await createEventMutation.mutateAsync(eventData);
        toast.success(language === 'pt' ? 'Evento guardado' : 'Event saved');
      } else {
        // Create new event
        await createEventMutation.mutateAsync(eventData);
        toast.success(language === 'pt' ? 'Evento adicionado' : 'Event added');
      }
      // Only close dialog on success — keep it open on error so user can retry
      setIsEventDialogOpen(false);
      setEditingEvent(null);
      resetForm();
    } catch (error) {
      logger.error('Error saving event', error);
      toast.error(language === 'pt' ? 'Erro ao guardar evento' : 'Error saving event');
    }
  };

  const deleteEvent = async (id: string) => {
    const confirmed = await confirm({
      title: language === 'pt' ? 'Remover evento' : 'Remove event',
      description: language === 'pt'
        ? 'Tens a certeza que queres remover este evento? Esta ação não pode ser revertida.'
        : 'Are you sure you want to remove this event? This action cannot be undone.',
      confirmLabel: language === 'pt' ? 'Remover' : 'Remove',
      destructive: true,
    });
    if (!confirmed) return;

    const event = events.find(e => e.id === id);
    setIsEventDialogOpen(false);

    if (event && (event as any).isPersisted) {
      // Delete from database
      try {
        await deleteEventMutation.mutateAsync(id);
        toast.success(language === 'pt' ? 'Evento removido' : 'Event removed');
      } catch (error) {
        logger.error('Error deleting event', error);
        toast.error(language === 'pt' ? 'Erro ao remover evento' : 'Error removing event');
      }
    } else {
      // Delete from local state
      setLocalEvents(localEvents.filter(e => e.id !== id));
      toast.success(language === 'pt' ? 'Evento removido' : 'Event removed');
    }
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

  const deleteTask = async (id: string) => {
    const confirmed = await confirm({
      title: language === 'pt' ? 'Remover tarefa' : 'Remove task',
      description: language === 'pt'
        ? 'Tens a certeza que queres remover esta tarefa?'
        : 'Are you sure you want to remove this task?',
      confirmLabel: language === 'pt' ? 'Remover' : 'Remove',
      destructive: true,
    });
    if (!confirmed) return;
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

  const handleEventDrop = useCallback(async (dayIndex: number, time: string) => {
    if (!draggedEvent) return;

    const duration = getEventDuration(draggedEvent);
    const newStartTime = time;
    const startHour = parseInt(time.split(':')[0]);
    const newEndTime = `${String(startHour + duration).padStart(2, '0')}:00`;

    if ((draggedEvent as any).isPersisted) {
      const [startHours, startMinutes] = newStartTime.split(':').map(Number);
      const [endHours, endMinutes] = newEndTime.split(':').map(Number);
      const targetDayOfWeek = weekDays[dayIndex].getDay();

      let eventDate: Date;
      if (draggedEvent.recurring) {
        const today = new Date();
        const daysUntil = (targetDayOfWeek - today.getDay() + 7) % 7;
        eventDate = addDays(today, daysUntil);
      } else {
        eventDate = weekDays[dayIndex];
      }

      const startDate = new Date(eventDate);
      startDate.setHours(startHours, startMinutes, 0, 0);
      const endDate = new Date(eventDate);
      endDate.setHours(endHours, endMinutes, 0, 0);
      if (endHours === 0 && endMinutes === 0) endDate.setDate(endDate.getDate() + 1);

      setDraggedEvent(null);
      try {
        await updateEventMutation.mutateAsync({
          id: draggedEvent.id,
          updates: {
            start_time: startDate.toISOString(),
            end_time: endDate.toISOString(),
            recurrence_rule: draggedEvent.recurring
              ? `BYDAY=${['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][targetDayOfWeek]}`
              : null,
          },
        });
        toast.success(language === 'pt' ? 'Evento movido' : 'Event moved');
      } catch (error) {
        logger.error('Error moving event', error);
        toast.error(language === 'pt' ? 'Erro ao mover evento' : 'Error moving event');
      }
    } else {
      setLocalEvents(prev => prev.map(e =>
        e.id === draggedEvent.id
          ? {
            ...e,
            day: e.recurring ? dayIndex : e.day,
            date: !e.recurring ? weekDays[dayIndex] : e.date,
            startTime: newStartTime,
            endTime: newEndTime,
          }
          : e
      ));
      setDraggedEvent(null);
      toast.success(language === 'pt' ? 'Evento movido' : 'Event moved');
    }
  }, [draggedEvent, weekDays, language, updateEventMutation]);

  const handleCellClick = useCallback((dayIndex: number, time: string) => {
    setSelectedDate(weekDays[dayIndex]);
    openNewEventDialog(dayIndex, time);
  }, [weekDays]);

  const handleMonthDayClick = useCallback((day: Date) => {
    setSelectedDate(day);
    setIsDayDetailOpen(true);
  }, []);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{t('schedule.title')}</h1>
            <p className="text-muted-foreground mt-1 hidden sm:block">{t('schedule.subtitle')}</p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* View Toggle */}
            <ToggleGroup type="single" value={viewMode} onValueChange={(v) => v && setViewMode(v as 'week' | 'month')}>
              <ToggleGroupItem value="week" aria-label={t('schedule.weekView')} className="gap-1.5 px-2 sm:px-3">
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">{t('schedule.weekView')}</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="month" aria-label={t('schedule.monthView')} className="gap-1.5 px-2 sm:px-3">
                <CalendarDays className="h-4 w-4" />
                <span className="hidden sm:inline">{t('schedule.monthView')}</span>
              </ToggleGroupItem>
            </ToggleGroup>

            <div className="h-6 w-px bg-border mx-0.5" />

            {/* Navigation */}
            <Button variant="outline" size="icon" onClick={() => viewMode === 'week' ? setCurrentWeek(subWeeks(currentWeek, 1)) : setCurrentMonth(subMonths(currentMonth, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => { setCurrentWeek(new Date()); setCurrentMonth(new Date()); setSelectedDate(new Date()); }} className="gap-1.5 px-2 sm:px-3">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">{t('schedule.today')}</span>
            </Button>
            <Button variant="outline" size="icon" onClick={() => viewMode === 'week' ? setCurrentWeek(addWeeks(currentWeek, 1)) : setCurrentMonth(addMonths(currentMonth, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>

            <div className="h-6 w-px bg-border mx-0.5" />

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
          onEventClick={openViewEvent}
          onEventDoubleClick={openEditDirectly}
          onDragStart={handleEventDragStart}
          onDrop={handleEventDrop}
          isMobile={isMobile}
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
          <div className="w-3 h-3 rounded bg-primary" />
          <span className="text-sm text-muted-foreground">{language === 'pt' ? 'Aulas' : 'Classes'}</span>
        </div>
        {(Object.keys(categoryColors) as EventCategory[]).filter(cat => cat !== 'class').map(cat => (
          <div key={cat} className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded", `bg-event-${cat}`)} />
            <span className="text-sm text-muted-foreground">{t(`schedule.category${cat.charAt(0).toUpperCase() + cat.slice(1)}`)}</span>
          </div>
        ))}
      </div>

      {/* Event Dialog */}
      {confirmDialogJsx}
      <EventDialog
        open={isEventDialogOpen}
        onOpenChange={(open) => {
          setIsEventDialogOpen(open);
          if (!open) setIsEventViewMode(false);
        }}
        editingEvent={editingEvent}
        eventForm={eventForm}
        setEventForm={setEventForm}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        language={language}
        t={t}
        onSave={saveEvent}
        onDelete={deleteEvent}
        viewMode={isEventViewMode}
        onSwitchToEdit={switchToEditMode}
        onNavigateToSource={() => {
          if (editingEvent?.category === 'exam') navigate('/exames');
          else if (editingEvent?.category === 'delivery') navigate('/trabalhos');
        }}
        isSaving={createEventMutation.isPending || updateEventMutation.isPending}
        subjects={subjects}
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
        onEventClick={openViewEvent}
        onAddEventClick={() => openNewEventDialog()}
        onAddTaskClick={() => setIsTaskDialogOpen(true)}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
      />
    </DashboardLayout>
  );
};

export default Schedule;
