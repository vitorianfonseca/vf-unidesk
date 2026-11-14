export type ClassType = 'theoretical' | 'practical' | 'lab';
export type EventCategory = 'class' | 'exam' | 'delivery' | 'meeting' | 'personal' | 'other';

export interface ScheduleEvent {
  id: string;
  title: string;
  abbreviation?: string;
  description?: string;
  location?: string;
  category: EventCategory;
  classType?: ClassType;
  date?: Date;
  /** Coluna do horário, 0 = segunda … 6 = domingo (eventos recorrentes). Ver weekday.ts. */
  day?: number;
  /** Cor da cadeira a que o evento pertence, quando tem uma. */
  color?: string;
  startTime: string;
  endTime: string;
  recurring?: boolean;
  isSynced?: boolean; // Events synced from exams/assignments
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
}

export interface EventFormData {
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
}

/** Strip iCal-style prefixes like "Aula – \nSUBJECT (PL1)" → "SUBJECT (PL1)" */
export function cleanEventTitle(title: string): string {
  // Unescape iCal literal \n sequences
  const s = title.replace(/\\n/gi, ' ').replace(/\n/g, ' ').trim();
  // Remove leading segment before first " - " or " – " (e.g. "Aula - ", "Exame – ")
  const cleaned = s.replace(/^[^–-]+\s*[-–]\s+/, '').trim();
  return cleaned || s;
}

// 30-minute slots from 08:00 to 23:30, then 00:00
export const timeSlots = (() => {
  const slots: string[] = [];
  for (let h = 8; h < 24; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  slots.push('00:00');
  return slots;
})();

export const categoryColors: Record<EventCategory, { bg: string; border: string; badge: string }> = {
  class: { bg: 'bg-event-class-bg', border: 'border-event-class', badge: 'bg-event-class text-primary-foreground' },
  exam: { bg: 'bg-event-exam-bg', border: 'border-event-exam', badge: 'bg-event-exam text-white' },
  delivery: { bg: 'bg-event-delivery-bg', border: 'border-event-delivery', badge: 'bg-event-delivery text-white' },
  meeting: { bg: 'bg-event-meeting-bg', border: 'border-event-meeting', badge: 'bg-event-meeting text-white' },
  personal: { bg: 'bg-event-personal-bg', border: 'border-event-personal', badge: 'bg-event-personal text-white' },
  other: { bg: 'bg-event-other-bg', border: 'border-event-other', badge: 'bg-event-other text-foreground' },
};

export const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

export const defaultEventForm: EventFormData = {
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
};

/** Fundo e traço de um cartão de evento: a cor da cadeira se existir, senão a do tipo de evento. Sempre opaco. */
export function eventCardStyle(evt: Pick<ScheduleEvent, 'category' | 'color'>): { backgroundColor: string; borderLeftColor: string } {
  if (evt.color) {
    return {
      backgroundColor: `color-mix(in srgb, ${evt.color} 16%, hsl(var(--card)))`,
      borderLeftColor: evt.color,
    };
  }
  return {
    backgroundColor: `hsl(var(--event-${evt.category}-bg))`,
    borderLeftColor: `hsl(var(--event-${evt.category}))`,
  };
}
