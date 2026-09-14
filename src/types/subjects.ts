import { Json } from '@/integrations/supabase/types';

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  abbreviation?: string | null;
  code?: string | null;
  credits?: number | null;
  color?: string | null;
  semester?: number | null;
  academic_year?: string | null;
  professor?: string | null;
  room?: string | null;
  schedule?: Json | null;
  min_attendance_pct?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface Folder {
  id: string;
  user_id: string;
  subject_id: string | null;
  parent_id?: string | null;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface File {
  id: string;
  user_id: string;
  subject_id: string | null;
  folder_id?: string | null;
  name: string;
  file_path: string;
  file_type?: string | null;
  file_size?: number | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  subject_id: string | null;
  folder_id?: string | null;
  parent_id?: string | null;
  title: string;
  content: Json | null;
  content_type: string;
  is_favorite: boolean | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface SubjectStats {
  folder_count: number;
  file_count: number;
  note_count: number;
  total_file_size: number;
}

export interface FolderTree extends Folder {
  children: FolderTree[];
  files: File[];
  notes: Note[];
}

// Exam types
export interface Exam {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  date: string; // ISO timestamp
  duration: number | null;
  room: string | null;
  type: 'normal' | 'resit' | 'special' | null;
  notes: string | null;
  is_completed: boolean;
  grade: number | null;
  max_grade: number | null;
  created_at: string;
  updated_at: string;
}

// Assignment types
export type Priority = 'low' | 'medium' | 'high';
export type AssignmentStatus = 'pending' | 'in_progress' | 'completed';

export interface Assignment {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string | null;
  due_date: string | null; // ISO timestamp
  priority: Priority;
  status: AssignmentStatus;
  grade: number | null;
  max_grade: number | null;
  type?: string | null;
  is_completed?: boolean;
  created_at: string;
  updated_at: string;
}

// Grade types
export interface Grade {
  id: string;
  user_id: string;
  subject_id: string | null;
  name: string;
  grade: number;
  max_grade: number | null;
  weight: number | null;
  date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// Attendance types
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Attendance {
  id: string;
  user_id: string;
  subject_id: string | null;
  date: string;
  status: AttendanceStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}
