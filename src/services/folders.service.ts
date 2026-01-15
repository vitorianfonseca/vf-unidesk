import { supabase } from '@/integrations/supabase/client';
import type { Folder, FolderTree, File, Note } from '@/types/subjects';

export const foldersService = {
  // Get all folders for a subject
  async getBySubject(subjectId: string): Promise<Folder[]> {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('subject_id', subjectId)
      .order('position');

    if (error) throw error;
    return data as Folder[];
  },

  // Get folder tree with nested folders, files, and notes
  async getFolderTree(subjectId: string): Promise<FolderTree[]> {
    const { data: folders, error: foldersError } = await supabase
      .from('folders')
      .select('*')
      .eq('subject_id', subjectId)
      .order('position');

    if (foldersError) throw foldersError;

    const { data: files, error: filesError } = await supabase
      .from('files')
      .select('*')
      .eq('subject_id', subjectId)
      .order('position');

    if (filesError) throw filesError;

    // Try to fetch notes, but catch errors to prevent 500
    let notes: Note[] = [];
    try {
      console.log('Fetching notes for subject:', subjectId);
      const { data: notesData, error: notesError } = await supabase
        .from('notes')
        .select('*')
        .eq('subject_id', subjectId)
        .order('position');

      if (notesError) {
        console.error('Error fetching notes:', {
          message: notesError.message,
          details: notesError.details,
          hint: notesError.hint,
          code: notesError.code,
        });
      } else if (notesData) {
        notes = notesData as Note[];
        console.log('Notes fetched successfully:', notes.length);
      }
    } catch (error) {
      console.error('Failed to fetch notes (exception):', error);
    }

    // Build tree structure
    const buildTree = (parentId: string | null = null): FolderTree[] => {
      return (folders as Folder[])
        .filter(f => f.parent_folder_id === parentId)
        .map(folder => ({
          ...folder,
          children: buildTree(folder.id),
          files: (files as File[]).filter(f => f.folder_id === folder.id),
          notes: notes.filter(n => n.folder_id === folder.id),
        }));
    };

    return buildTree();
  },

  // Get single folder by id
  async getById(id: string): Promise<Folder | null> {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Folder | null;
  },

  // Create new folder
  async create(folder: Omit<Folder, 'id' | 'created_at' | 'updated_at'>): Promise<Folder> {
    const { data, error } = await supabase
      .from('folders')
      .insert(folder)
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  },

  // Update folder
  async update(id: string, updates: Partial<Folder>): Promise<Folder> {
    const { data, error } = await supabase
      .from('folders')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  },

  // Delete folder (will cascade to subfolders, files, notes)
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('folders')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Move folder to different parent or subject
  async move(id: string, parentFolderId: string | null, position?: number): Promise<Folder> {
    const updates: Partial<Folder> = { parent_folder_id: parentFolderId };
    if (position !== undefined) updates.position = position;

    const { data, error } = await supabase
      .from('folders')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  },

  // Reorder folders
  async reorder(folderId: string, newPosition: number): Promise<void> {
    const { error } = await supabase
      .from('folders')
      .update({ position: newPosition })
      .eq('id', folderId);

    if (error) throw error;
  },
};
