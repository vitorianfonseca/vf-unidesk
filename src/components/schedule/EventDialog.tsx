import { format } from "date-fns";
import { pt, enUS } from "date-fns/locale";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EventFormData, EventCategory, ClassType, ScheduleEvent, timeSlots, dayKeys } from "./types";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEvent: ScheduleEvent | null;
  eventForm: EventFormData;
  setEventForm: (form: EventFormData) => void;
  selectedDate: Date;
  language: string;
  t: (key: string) => string;
  onSave: () => void;
  onDelete: (id: string) => void;
}

export function EventDialog({
  open,
  onOpenChange,
  editingEvent,
  eventForm,
  setEventForm,
  selectedDate,
  language,
  t,
  onSave,
  onDelete,
}: EventDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
              <Button variant="destructive" onClick={() => onDelete(editingEvent.id)}>
                <Trash2 className="h-4 w-4 mr-2" />
                {t('schedule.delete')}
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t('schedule.cancel')}
              </Button>
              <Button onClick={onSave}>
                {t('schedule.save')}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
