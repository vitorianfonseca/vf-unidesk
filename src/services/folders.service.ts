import { supabase } from '@/integrations/supabase/client';
import type { Folder, FolderTree, File, Note } from '@/types/subjects';
import { logger } from '@/lib/logger';

export const foldersService = {
  // Get all folders for a subject
  async getBySubject(subjectId: string): Promise<Folder[]> {
    const { data, error } = await supabase
      .from('folders')
      .select('*')
      .eq('subject_id', subjectId)
      .order('created_at');

    if (error) throw error;
    return data as Folder[];
  },

  // Get folder tree with nested folders, files, and notes
  async getFolderTree(subjectId: string): Promise<FolderTree[]> {
    const { data: folders, error: foldersError } = await supabase
      .from('folders')
      .select('*')
      .eq('subject_id', subjectId)
      .order('created_at');

    if (foldersError) throw foldersError;

    const { data: files, error: filesError } = await supabase
      .from('files')
      .select('*')
      .eq('subject_id', subjectId)
      .order('name');

    if (filesError) throw filesError;

    // Fetch notes
    let notes: Note[] = [];
    try {
      const { data: notesData, error: notesError } = await supabase
        .from('notes')
        .select('*')
        .eq('subject_id', subjectId)
        .is('deleted_at', null)
        .order('title');

      if (notesError) {
        logger.error('Error fetching notes', notesError);
      } else if (notesData) {
        notes = notesData as Note[];
      }
    } catch (error) {
      logger.error('Failed to fetch notes', error);
    }

    // Build tree structure
    const buildTree = (parentId: string | null = null): FolderTree[] => {
      return (folders as Folder[])
        .filter(f => f.parent_id === parentId)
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
  async create(folder: Omit<Folder, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Folder> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('folders')
      .insert({
        ...folder,
        user_id: user.id,
      })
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

  // Move folder to different parent
  async move(id: string, parentId: string | null): Promise<Folder> {
    const { data, error } = await supabase
      .from('folders')
      .update({ parent_id: parentId })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Folder;
  },
};
