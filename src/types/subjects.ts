import { Json } from '@/integrations/supabase/types';

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  abbreviation?: string | null;
  code?: string | null;
  credits?: number | null;
  color?: string | null;
  semester?: number | null;
  academic_year?: string | null;
  professor?: string | null;
  room?: string | null;
  schedule?: Json | null;
  created_at: string;
  updated_at: string;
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
  title: string;
  content: Json | null;
  is_favorite: boolean | null;
  created_at: string;
  updated_at: string;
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
