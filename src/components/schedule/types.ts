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
  day?: number; // 0-4 for Monday-Friday (for recurring classes)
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

export const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

export const categoryColors: Record<EventCategory, { bg: string; border: string; badge: string }> = {
  class: { bg: 'bg-event-class-bg', border: 'border-event-class', badge: 'bg-event-class text-white' },
  exam: { bg: 'bg-event-exam-bg', border: 'border-event-exam', badge: 'bg-event-exam text-white' },
  delivery: { bg: 'bg-event-delivery-bg', border: 'border-event-delivery', badge: 'bg-event-delivery text-white' },
  meeting: { bg: 'bg-event-meeting-bg', border: 'border-event-meeting', badge: 'bg-event-meeting text-white' },
  personal: { bg: 'bg-event-personal-bg', border: 'border-event-personal', badge: 'bg-event-personal text-white' },
  other: { bg: 'bg-event-other-bg', border: 'border-event-other', badge: 'bg-event-other text-foreground' },
};

export const dayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const;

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
