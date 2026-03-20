import React from "react";
import { format } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { Trash2, Clock, MapPin, AlignLeft, Pencil, Loader2, CalendarIcon, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EventFormData, EventCategory, ClassType, ScheduleEvent, timeSlots, dayKeys, cleanEventTitle } from "./types";
import type { Subject } from "@/types/subjects";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEvent: ScheduleEvent | null;
  eventForm: EventFormData;
  setEventForm: React.Dispatch<React.SetStateAction<EventFormData>>;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  language: string;
  t: (key: string) => string;
  onSave: () => void;
  onDelete: (id: string) => void;
  viewMode?: boolean;
  onSwitchToEdit?: () => void;
  onNavigateToSource?: () => void;
  isSaving?: boolean;
  subjects?: Subject[];
}

export function EventDialog({
  open,
  onOpenChange,
  editingEvent,
  eventForm,
  setEventForm,
  selectedDate,
  onDateChange,
  language,
  t,
  onSave,
  onDelete,
  viewMode = false,
  onSwitchToEdit,
  onNavigateToSource,
  isSaving = false,
  subjects = [],
}: EventDialogProps) {
  // Freeze viewMode during close animation to prevent flash of edit form
  const [stableViewMode, setStableViewMode] = React.useState(viewMode);
  const [datePickerOpen, setDatePickerOpen] = React.useState(false);

  React.useEffect(() => {
    if (open) setStableViewMode(viewMode);
  }, [open, viewMode]);

  // Close date picker when dialog closes
  React.useEffect(() => {
    if (!open) setDatePickerOpen(false);
  }, [open]);

  // Valid end times: slots strictly after startTime, plus 00:00 (next-day midnight)
  const validEndTimes = React.useMemo(() => {
    const [sh, sm] = eventForm.startTime.split(':').map(Number);
    const startTotal = sh * 60 + sm;
    return timeSlots.filter(ts => {
      if (ts === '00:00') return true;
      const [eh, em] = ts.split(':').map(Number);
      return (eh * 60 + em) > startTotal;
    });
  }, [eventForm.startTime]);

  const isInvalidTimeRange = false; // endTime select is filtered so invalid options can't be chosen

  const handleStartTimeChange = (v: string) => {
    const [sh] = v.split(':').map(Number);
    const nextH = sh + 1;
    const autoEnd = nextH >= 24 ? '00:00' : `${String(nextH).padStart(2, '0')}:00`;
    // Only auto-correct if current endTime is no longer valid for the new startTime
    const [eh, em] = eventForm.endTime.split(':').map(Number);
    const [nsh, nsm] = v.split(':').map(Number);
    const currentEndStillValid = eventForm.endTime === '00:00' || (eh * 60 + em) > (nsh * 60 + nsm);
    setEventForm(prev => ({ ...prev, startTime: v, endTime: currentEndStillValid ? prev.endTime : autoEnd }));
  };

  const categoryLabel = editingEvent
    ? t(`schedule.category${editingEvent.category.charAt(0).toUpperCase() + editingEvent.category.slice(1)}`)
    : '';

  if (stableViewMode && editingEvent) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm" onInteractOutside={() => {}}>
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: `hsl(var(--event-${editingEvent.category}))` }}
              />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {categoryLabel}
              </span>
              {editingEvent.classType && editingEvent.category === 'class' && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-1">
                  {t(`schedule.${editingEvent.classType}`)}
                </Badge>
              )}
            </div>
            <DialogTitle className="text-lg leading-snug">{cleanEventTitle(editingEvent.title)}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{editingEvent.startTime} – {editingEvent.endTime}</span>
              {editingEvent.recurring && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 ml-auto">
                  {language === 'pt' ? 'Recorrente' : 'Recurring'}
                </Badge>
              )}
            </div>

            {editingEvent.location && (
              <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{editingEvent.location}</span>
              </div>
            )}

            {editingEvent.description && !editingEvent.description.startsWith('[ical:') && (
              <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <AlignLeft className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{editingEvent.description}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1 justify-between">
            {editingEvent.isSynced ? (
              <p className="text-xs text-muted-foreground self-center">
                {language === 'pt' ? 'Sincronizado automaticamente' : 'Synced automatically'}
              </p>
            ) : (
              <Button size="sm" variant="ghost" className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { onDelete(editingEvent.id); onOpenChange(false); }}>
                <Trash2 className="h-3.5 w-3.5" />
                {language === 'pt' ? 'Eliminar' : 'Delete'}
              </Button>
            )}
            {editingEvent.isSynced ? (
              <Button size="sm" variant="outline" onClick={() => { onOpenChange(false); onNavigateToSource?.(); }} className="gap-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
                {editingEvent.category === 'exam'
                  ? (language === 'pt' ? 'Ir para Exames' : 'Go to Exams')
                  : (language === 'pt' ? 'Ir para Trabalhos' : 'Go to Assignments')}
              </Button>
            ) : (
              <Button size="sm" onClick={onSwitchToEdit} className="gap-1.5">
                <Pencil className="h-3.5 w-3.5" />
                {language === 'pt' ? 'Editar' : 'Edit'}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editingEvent ? t('schedule.editEvent') : t('schedule.addEvent')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          {subjects.length > 0 && (
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Cadeira (opcional)' : 'Subject (optional)'}</Label>
              <Select
                value=""
                onValueChange={(id) => {
                  const sub = subjects.find(s => s.id === id);
                  if (!sub) return;
                  setEventForm(prev => ({
                    ...prev,
                    title: sub.name,
                    abbreviation: sub.abbreviation || sub.name.slice(0, 3).toUpperCase(),
                    location: sub.room || prev.location,
                    category: 'class' as EventCategory,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={language === 'pt' ? 'Preencher a partir de uma cadeira…' : 'Fill from a subject…'} />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map(s => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.abbreviation ? `${s.abbreviation} — ${s.name}` : s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('schedule.eventTitle')}</Label>
              <Input
                placeholder={t('schedule.eventTitle')}
                value={eventForm.title}
                onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('schedule.abbreviation')}</Label>
              <Input
                placeholder="Ex: AM1"
                value={eventForm.abbreviation}
                onChange={(e) => setEventForm(prev => ({ ...prev, abbreviation: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('schedule.category')}</Label>
            <Select value={eventForm.category} onValueChange={(v) => setEventForm(prev => ({ ...prev, category: v as EventCategory }))}>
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
              <Select value={eventForm.classType} onValueChange={(v) => setEventForm(prev => ({ ...prev, classType: v as ClassType }))}>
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
              onChange={(e) => setEventForm(prev => ({ ...prev, location: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('schedule.description')}</Label>
            <Input
              placeholder={language === 'pt' ? 'Descrição opcional' : 'Optional description'}
              value={eventForm.description}
              onChange={(e) => setEventForm(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('schedule.startTime')}</Label>
              <Select value={eventForm.startTime} onValueChange={handleStartTimeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.filter(ts => ts !== '00:00').map(ts => <SelectItem key={ts} value={ts}>{ts}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('schedule.endTime')}</Label>
              <Select value={eventForm.endTime} onValueChange={(v) => setEventForm(prev => ({ ...prev, endTime: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {validEndTimes.map(ts => <SelectItem key={ts} value={ts}>{ts}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="recurring"
              checked={eventForm.recurring}
              onCheckedChange={(checked) => setEventForm(prev => ({ ...prev, recurring: checked === true }))}
            />
            <Label htmlFor="recurring" className="font-normal">{t('schedule.recurring')}</Label>
          </div>

          {eventForm.recurring && (
            <div className="space-y-2">
              <Label>{t('schedule.dayOfWeek')}</Label>
              <Select value={eventForm.day.toString()} onValueChange={(v) => setEventForm(prev => ({ ...prev, day: parseInt(v) }))}>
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
            <div className="space-y-2">
              <Label>{t('schedule.selectDate')}</Label>
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    {format(selectedDate, 'PPP', { locale: language === 'pt' ? pt : enUS })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) { onDateChange(date); setDatePickerOpen(false); }
                    }}
                    locale={language === 'pt' ? pt : enUS}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="flex gap-2 justify-between">
            {editingEvent && (
              <Button variant="destructive" onClick={() => onDelete(editingEvent.id)}>
                <Trash2 className="h-4 w-4 mr-2" />
                {t('schedule.delete')}
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t('schedule.cancel')}
              </Button>
              <Button onClick={onSave} disabled={isSaving || isInvalidTimeRange}>
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {t('schedule.save')}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
