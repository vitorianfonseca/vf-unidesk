import { Json } from '@/integrations/supabase/types';

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  abbreviation: string;
  code?: string;
  color?: string;
  professor?: string;
  days?: string[];
  time_start?: string;
  time_end?: string;
  location?: string;
  semester?: number;
  academic_year?: string;
  credits?: number;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  subject_id: string;
  parent_folder_id?: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface File {
  id: string;
  subject_id: string;
  folder_id?: string;
  name: string;
  description?: string;
  file_type: string;
  file_size?: number;
  storage_path: string;
  uploaded_by?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  subject_id: string;
  folder_id?: string;
  title: string;
  content: Json; // BlockNote JSON content
  created_by: string;
  updated_by?: string;
  position: number;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  last_edited_at?: string;
}

export interface NoteCollaborator {
  id: string;
  note_id: string;
  user_id: string;
  role: 'owner' | 'editor' | 'viewer';
  cursor_position?: Json;
  last_seen_at?: string;
  created_at: string;
}

export interface NoteVersion {
  id: string;
  note_id: string;
  content: Json;
  title?: string;
  created_by?: string;
  created_at: string;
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
