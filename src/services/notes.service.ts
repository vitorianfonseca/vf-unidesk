import { supabase } from '@/integrations/supabase/client';
import type { Note } from '@/types/subjects';
import type { Json } from '@/integrations/supabase/types';
import { logger } from '@/lib/logger';

export const notesService = {
  // Get all notes for the current user
  async getAll(): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data as Note[];
  },

  // Get all notes for a subject
  async getBySubject(subjectId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .is('deleted_at', null)
      .order('title');

    if (error) {
      logger.error('[notesService] getBySubject error', error);
      throw error;
    }
    return data as Note[];
  },

  // Get notes in a folder
  async getByFolder(folderId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('folder_id', folderId)
      .is('deleted_at', null)
      .order('title');

    if (error) throw error;
    return data as Note[];
  },

  // Get single note by id
  async getById(id: string): Promise<Note | null> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as Note | null;
  },

  // Create new note
  async create(note: Omit<Note, 'id' | 'created_at' | 'updated_at' | 'user_id'>): Promise<Note> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('notes')
      .insert({
        ...note,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Update note
  async update(id: string, updates: Partial<Note>): Promise<Note> {
    const { data, error } = await supabase
      .from('notes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Update note content (optimized for frequent updates)
  async updateContent(id: string, content: Json): Promise<void> {
    // First verify user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      logger.error('[notesService] User not authenticated');
      throw new Error('User not authenticated');
    }

    const { data, error, count } = await supabase
      .from('notes')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id) // Explicitly match user_id for RLS
      .select('id, content')
      .single();

    if (error) {
      logger.error('[notesService] Error updating content', error);
      throw error;
    }

    if (!data) {
      logger.error('[notesService] No data returned - note may not exist or RLS blocked');
      throw new Error('Failed to update note - no data returned');
    }
  },

  // Soft-delete note (moves to trash)
  async delete(id: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('notes')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
  },

  // Get trashed notes for a subject (deleted within the last 15 days)
  async getTrashed(subjectId: string): Promise<Note[]> {
    const cutoff = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .not('deleted_at', 'is', null)
      .gte('deleted_at', cutoff)
      .order('deleted_at', { ascending: false });

    if (error) throw error;
    return data as Note[];
  },

  // Restore a trashed note
  async restore(id: string): Promise<void> {
    const { error } = await supabase
      .from('notes')
      .update({ deleted_at: null })
      .eq('id', id);

    if (error) throw error;
  },

  // Permanently delete a note (hard-delete)
  async permanentDelete(id: string): Promise<void> {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Toggle favorite status
  async toggleFavorite(id: string): Promise<Note> {
    const note = await this.getById(id);
    if (!note) throw new Error('Note not found');

    const { data, error } = await supabase
      .from('notes')
      .update({ is_favorite: !note.is_favorite })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Move note to different folder
  async move(id: string, folderId: string | null): Promise<Note> {
    const { data, error } = await supabase
      .from('notes')
      .update({ folder_id: folderId })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Subscribe to note changes for real-time collaboration
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  subscribeToNote(noteId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`note-${noteId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notes',
          filter: `id=eq.${noteId}`,
        },
        callback
      )
      .subscribe();
  },

  // Create an AI-generated HTML note
  async createHtmlNote(subjectId: string, title: string, html: string): Promise<Note> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: user.id,
        subject_id: subjectId,
        title,
        content: { html } as unknown as Json,
        content_type: 'html',
      })
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Search notes by title
  async search(subjectId: string, query: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .ilike('title', `%${query}%`);

    if (error) throw error;
    return data as Note[];
  },

  // Set or clear the parent note (for sub-page hierarchy)
  async setParent(id: string, parentId: string | null): Promise<Note> {
    const { data, error } = await supabase
      .from('notes')
      .update({ parent_id: parentId })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },
};
