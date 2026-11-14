import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLanguage } from "@/hooks/useLanguage";
import { useIsMobile } from "@/hooks/use-mobile";
import { useExams } from "@/hooks/use-exams";
import { useAssignments } from "@/hooks/use-assignments";
import { useSubjects } from "@/hooks/use-subjects";
import { useAcademicEvents, useCreateAcademicEvent, useUpdateAcademicEvent, useDeleteAcademicEvent } from "@/hooks/use-academic-events";
import type { EventType, AcademicEvent } from "@/services/academic-events.service";
import { academicEventsService } from "@/services/academic-events.service";
import * as icalService from "@/services/ical.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Calendar, CalendarSync, ChevronLeft, ChevronRight, Download, Plus, CalendarDays, LayoutGrid, RefreshCw } from "lucide-react";
import { useState, useCallback, useEffect, useRef, DragEvent, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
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
import { bydayOfColumn, columnOfDate, nextDateForColumn } from "@/components/schedule/weekday";
import { loadTasks, saveTasks } from "@/components/schedule/task-storage";

// Fields we write to academic_events for an iCal-sourced event, shared by
// both the create and update paths so both build (and compare) the exact
// same shape.
interface IcalEventPayload {
  title: string;
  abbreviation: string;
  description: string;
  location: string | null;
  event_type: EventType;
  start_time: string;
  end_time: string;
  is_recurring: boolean;
  recurrence_rule: string | null;
  subject_id: string | null;
}

function icalEventHasChanged(existing: AcademicEvent, next: IcalEventPayload): boolean {
  return (
    existing.title !== next.title ||
    existing.abbreviation !== next.abbreviation ||
    existing.location !== next.location ||
    existing.event_type !== next.event_type ||
    existing.start_time !== next.start_time ||
    existing.end_time !== next.end_time ||
    Boolean(existing.is_recurring) !== next.is_recurring ||
    existing.recurrence_rule !== next.recurrence_rule ||
    existing.subject_id !== next.subject_id
  );
}

const Schedule = () => {
  const { t, language } = useLanguage();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
  const [tasks, setTasksState] = useState<Task[]>(loadTasks);
  const setTasks = useCallback((next: Task[]) => {
    setTasksState(next);
    saveTasks(next);
  }, []);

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
        // `day` é a coluna do horário (0 = segunda), não o getDay() do JavaScript.
        day: event.is_recurring ? columnOfDate(startDate) : undefined,
        color: getSubject(event.subject_id)?.color || undefined,
        isPersisted: true,
      };
    });
  }, [academicEvents, getSubject]);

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

  // iCal state
  const [isIcalDialogOpen, setIsIcalDialogOpen] = useState(false);
  const [icalUrl, setIcalUrl] = useState(() => icalService.getStoredUrl() || '');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(() => icalService.getLastSynced());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-sync on page open if URL saved and >1h since last sync
  useEffect(() => {
    const url = icalService.getStoredUrl();
    const lastSync = icalService.getLastSynced();
    if (url && (!lastSync || Date.now() - lastSync > 60 * 60 * 1000)) {
      performIcalSync(url, true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const performIcalSync = useCallback(async (url: string, silent = false) => {
    if (!url.trim()) return;
    setIsSyncing(true);
    try {
      // Step 1: fetch from edge function
      const parsed = await icalService.syncFromUrl(url);
      if (!silent) toast.info(`Recebidos ${parsed.length} eventos, a guardar...`);

      const extractAbbrev = (title: string) => {
        // "Aula - SI (PL4) - LDA.DEI" → "SI"
        const parts = title.split(/\s*[-–]\s*/);
        if (parts.length >= 2) {
          const sub = parts[1].split(/[\s(]/)[0].trim();
          if (sub && sub.length >= 2 && sub.length <= 6) return sub.toUpperCase();
        }
        return title.slice(0, 4).toUpperCase();
      };

      // A sigla extraida do titulo e o que liga a aula a uma cadeira. Sem isto o
      // subject_id ficava sempre nulo e as presencas a partir do horario nao
      // tinham como saber a que cadeira pertencia cada aula.
      const porSigla = new Map<string, string[]>();
      subjects.forEach(sub => {
        const sigla = sub.abbreviation?.trim().toUpperCase();
        if (!sigla) return;
        porSigla.set(sigla, [...(porSigla.get(sigla) ?? []), sub.id]);
      });

      // Uma sigla partilhada por duas cadeiras nao da para resolver sozinha:
      // fica por ligar, para ninguem escolher errado por ela.
      const resolverCadeira = (sigla: string): string | null => {
        const ids = porSigla.get(sigla);
        return ids && ids.length === 1 ? ids[0] : null;
      };

      const semCadeira = new Set<string>();
      const ambiguas = new Set<string>();
      let ligadas = 0;

      // Builds the DB payload for a parsed event, resolving its subject link
      // as a side effect (tallied once per parsed event, whether it ends up
      // being created or updated).
      const buildPayload = (ev: icalService.ParsedICalEvent): IcalEventPayload => {
        const sigla = extractAbbrev(ev.title);
        const subjectId = resolverCadeira(sigla);
        if (subjectId) {
          ligadas += 1;
        } else if (porSigla.has(sigla)) {
          ambiguas.add(sigla);
        } else {
          semCadeira.add(sigla);
        }
        return {
          title: ev.title,
          abbreviation: sigla,
          description: icalService.makeICalDescription(ev.external_uid),
          location: ev.location,
          event_type: ev.event_type,
          start_time: ev.start_time,
          end_time: ev.end_time,
          is_recurring: ev.is_recurring,
          recurrence_rule: ev.recurrence_rule,
          subject_id: subjectId,
        };
      };

      // Diff by external_uid instead of wiping everything first: a sync that
      // fails partway through must not leave the schedule empty.
      const existing = academicEvents.filter(e => icalService.isICalEvent(e));
      const plan = icalService.planSync(parsed, existing);

      const BATCH = 20;

      const createResult = await icalService.runInBatches(plan.toCreate, BATCH, ev =>
        academicEventsService.create(buildPayload(ev))
      );

      let updateResult: icalService.BatchRunResult = { succeeded: 0, total: 0, error: null };
      if (!createResult.error) {
        const changedUpdates = plan.toUpdate
          .map(({ existing: existingEv, parsed: ev }) => ({ existingEv, payload: buildPayload(ev) }))
          .filter(({ existingEv, payload }) => icalEventHasChanged(existingEv, payload));

        updateResult = await icalService.runInBatches(changedUpdates, BATCH, ({ existingEv, payload }) =>
          academicEventsService.update(existingEv.id, payload)
        );
      }

      let deleteResult: icalService.BatchRunResult = { succeeded: 0, total: 0, error: null };
      if (!createResult.error && !updateResult.error) {
        deleteResult = await icalService.runInBatches(plan.toDelete, BATCH, e =>
          academicEventsService.delete(e.id)
        );
      }

      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
      icalService.setLastSynced();
      setLastSyncTime(Date.now());
      icalService.setStoredUrl(url);

      const firstError = createResult.error ?? updateResult.error ?? deleteResult.error;
      if (firstError) {
        const msg = firstError instanceof Error ? firstError.message : String(firstError);
        toast.error(
          language === 'pt'
            ? `Sincronização incompleta (${createResult.succeeded}/${createResult.total} criados, ${updateResult.succeeded}/${updateResult.total} atualizados, ${deleteResult.succeeded}/${deleteResult.total} removidos). Erro: ${msg}`
            : `Sync incomplete (${createResult.succeeded}/${createResult.total} created, ${updateResult.succeeded}/${updateResult.total} updated, ${deleteResult.succeeded}/${deleteResult.total} removed). Error: ${msg}`,
          { duration: 15000 }
        );
        return;
      }

      if (!silent) {
        toast.success(
          language === 'pt'
            ? `${parsed.length} eventos importados, ${ligadas} ligados a cadeiras`
            : `${parsed.length} events imported, ${ligadas} linked to subjects`
        );
        if (semCadeira.size > 0) {
          const lista = [...semCadeira].sort().join(', ');
          toast.warning(
            language === 'pt'
              ? `Sem cadeira correspondente: ${lista}. Cria as cadeiras com estas abreviaturas e sincroniza outra vez.`
              : `No matching subject: ${lista}. Create subjects with these abbreviations and sync again.`,
            { duration: 10000 }
          );
        }
        if (ambiguas.size > 0) {
          const lista = [...ambiguas].sort().join(', ');
          toast.warning(
            language === 'pt'
              ? `Abreviatura repetida em mais de uma cadeira: ${lista}. Ficaram por ligar para nao escolher errado.`
              : `Abbreviation shared by more than one subject: ${lista}. Left unlinked to avoid picking wrong.`,
            { duration: 10000 }
          );
        }
      }
    } catch (err) {
      logger.error('iCal sync failed', err);
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : JSON.stringify(err);
      if (!silent) toast.error(msg, { duration: 10000 });
    } finally {
      setIsSyncing(false);
    }
  }, [academicEvents, language, queryClient]);

  const handleIcsFileUpload = useCallback(async (file: File) => {
    setIsSyncing(true);
    try {
      const text = await file.text();
      const parsed = icalService.parseIcsText(text);

      const buildPayload = (ev: icalService.ParsedICalEvent): IcalEventPayload => ({
        title: ev.title,
        abbreviation: ev.title.slice(0, 3).toUpperCase(),
        description: icalService.makeICalDescription(ev.external_uid),
        location: ev.location,
        event_type: ev.event_type,
        start_time: ev.start_time,
        end_time: ev.end_time,
        is_recurring: ev.is_recurring,
        recurrence_rule: ev.recurrence_rule,
        subject_id: null,
      });

      // Diff by external_uid instead of wiping everything first: a failed
      // upload must not leave the schedule empty.
      const existing = academicEvents.filter(e => icalService.isICalEvent(e));
      const plan = icalService.planSync(parsed, existing);

      const BATCH = 20;

      const createResult = await icalService.runInBatches(plan.toCreate, BATCH, ev =>
        academicEventsService.create(buildPayload(ev))
      );

      let updateResult: icalService.BatchRunResult = { succeeded: 0, total: 0, error: null };
      if (!createResult.error) {
        const changedUpdates = plan.toUpdate
          .map(({ existing: existingEv, parsed: ev }) => ({ existingEv, payload: buildPayload(ev) }))
          .filter(({ existingEv, payload }) => icalEventHasChanged(existingEv, payload));

        updateResult = await icalService.runInBatches(changedUpdates, BATCH, ({ existingEv, payload }) =>
          academicEventsService.update(existingEv.id, payload)
        );
      }

      let deleteResult: icalService.BatchRunResult = { succeeded: 0, total: 0, error: null };
      if (!createResult.error && !updateResult.error) {
        deleteResult = await icalService.runInBatches(plan.toDelete, BATCH, e =>
          academicEventsService.delete(e.id)
        );
      }

      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
      icalService.setLastSynced();
      setLastSyncTime(Date.now());

      const firstError = createResult.error ?? updateResult.error ?? deleteResult.error;
      if (firstError) {
        const msg = firstError instanceof Error ? firstError.message : String(firstError);
        toast.error(
          language === 'pt'
            ? `Importação incompleta (${createResult.succeeded}/${createResult.total} criados, ${updateResult.succeeded}/${updateResult.total} atualizados, ${deleteResult.succeeded}/${deleteResult.total} removidos). Erro: ${msg}`
            : `Import incomplete (${createResult.succeeded}/${createResult.total} created, ${updateResult.succeeded}/${updateResult.total} updated, ${deleteResult.succeeded}/${deleteResult.total} removed). Error: ${msg}`,
          { duration: 15000 }
        );
        return;
      }

      toast.success(language === 'pt' ? `${parsed.length} eventos importados` : `${parsed.length} events imported`);
    } catch (err) {
      logger.error('iCal file parse failed', err);
      toast.error(language === 'pt' ? 'Erro ao ler ficheiro .ics' : 'Failed to read .ics file');
    } finally {
      setIsSyncing(false);
    }
  }, [academicEvents, language, queryClient]);

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  // Reset form
  const resetForm = () => {
    setEventForm(defaultEventForm);
  };

  const clearAllEvents = async () => {
    // Close iCal dialog first so the confirm dialog isn't blocked behind it
    setIsIcalDialogOpen(false);
    await new Promise(resolve => setTimeout(resolve, 150));
    const confirmed = await confirm({
      title: language === 'pt' ? 'Limpar calendário' : 'Clear calendar',
      description: language === 'pt'
        ? `Tens a certeza que queres remover todos os ${academicEvents.length} eventos? Esta ação não pode ser revertida.`
        : `Are you sure you want to remove all ${academicEvents.length} events? This cannot be undone.`,
      confirmLabel: language === 'pt' ? 'Limpar tudo' : 'Clear all',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await academicEventsService.deleteAll();
      queryClient.invalidateQueries({ queryKey: ['academic-events'] });
      toast.success(language === 'pt' ? 'Calendário limpo' : 'Calendar cleared');
    } catch (err) {
      logger.error('Error clearing events', err);
      toast.error(language === 'pt' ? 'Erro ao limpar eventos' : 'Error clearing events');
    }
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
          // Recorrente: a próxima data que calha na coluna escolhida.
          return nextDateForColumn(eventForm.day, new Date());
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
      event_type: eventForm.category,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      is_recurring: eventForm.recurring,
      recurrence_rule: eventForm.recurring ? bydayOfColumn(eventForm.day) : null,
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
        id: crypto.randomUUID(),
        title: newTaskTitle.trim(),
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
            <h1 className="text-[28px] font-semibold leading-[1.1] sm:text-[34px]">{t('schedule.title')}</h1>
            <p className="mt-1.5 hidden text-[15px] text-muted-foreground sm:block">{t('schedule.subtitle')}</p>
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

            {/* iCal Import/Export */}
            <Button variant="outline" size="icon" onClick={() => setIsIcalDialogOpen(true)} title={language === 'pt' ? 'Importar/Exportar calendário' : 'Import/Export calendar'}>
              <CalendarSync className="h-4 w-4" />
            </Button>

            {/* Add Event Button */}
            <Button variant="primary" onClick={() => openNewEventDialog()} className="px-3" aria-label={language === 'pt' ? 'Novo evento' : 'New event'}>
              <Plus className="h-4 w-4" />
              <span className="hidden lg:inline">{language === 'pt' ? 'Novo evento' : 'New event'}</span>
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

      {/* iCal Import/Export Dialog */}
      <Dialog open={isIcalDialogOpen} onOpenChange={setIsIcalDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{language === 'pt' ? 'Calendário iCal' : 'iCal Calendar'}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="import">
            <TabsList className="w-full">
              <TabsTrigger value="import" className="flex-1">{language === 'pt' ? 'Importar' : 'Import'}</TabsTrigger>
              <TabsTrigger value="export" className="flex-1">{language === 'pt' ? 'Exportar' : 'Export'}</TabsTrigger>
            </TabsList>

            <TabsContent value="import" className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'pt' ? 'URL iCal do portal escolar' : 'School portal iCal URL'}
                </label>
                <Input
                  placeholder="https://..."
                  value={icalUrl}
                  onChange={(e) => setIcalUrl(e.target.value)}
                />
                {lastSyncTime && (
                  <p className="text-xs text-muted-foreground">
                    {language === 'pt' ? 'Última sincronização: ' : 'Last sync: '}
                    {new Date(lastSyncTime).toLocaleString(language === 'pt' ? 'pt-PT' : 'en-US')}
                  </p>
                )}
              </div>

              <Button
                className="w-full"
                onClick={() => performIcalSync(icalUrl)}
                disabled={isSyncing || !icalUrl.trim()}
              >
                {isSyncing
                  ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  : <RefreshCw className="h-4 w-4 mr-2" />}
                {language === 'pt' ? 'Sincronizar agora' : 'Sync now'}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    {language === 'pt' ? 'ou' : 'or'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {language === 'pt' ? 'Importar ficheiro .ics' : 'Import .ics file'}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ics,text/calendar"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleIcsFileUpload(file);
                    e.target.value = '';
                  }}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSyncing}
                >
                  {language === 'pt' ? 'Escolher ficheiro .ics' : 'Choose .ics file'}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="export" className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground">
                {language === 'pt'
                  ? 'Descarrega todos os teus eventos do horário em formato .ics (compatível com Google Calendar, Apple Calendar, etc.)'
                  : 'Download all your schedule events as an .ics file (compatible with Google Calendar, Apple Calendar, etc.)'}
              </p>
              <Button
                className="w-full"
                onClick={() => icalService.exportToIcs(academicEvents)}
                disabled={academicEvents.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Descarregar .ics' : 'Download .ics'}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">{language === 'pt' ? 'zona perigosa' : 'danger zone'}</span>
                </div>
              </div>

              <Button
                variant="destructive"
                className="w-full"
                disabled={academicEvents.length === 0}
                onClick={clearAllEvents}
              >
                {language === 'pt' ? 'Limpar todos os eventos' : 'Clear all events'}
              </Button>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Schedule;
