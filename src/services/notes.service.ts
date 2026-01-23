import { supabase } from '@/integrations/supabase/client';
import type { Note } from '@/types/subjects';
import type { Json } from '@/integrations/supabase/types';

export const notesService = {
  // Get all notes for a subject
  async getBySubject(subjectId: string): Promise<Note[]> {
    console.log('[notesService] getBySubject called:', subjectId);
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .order('title');

    if (error) {
      console.error('[notesService] getBySubject error:', error);
      throw error;
    }
    console.log('[notesService] getBySubject returned', data?.length || 0, 'notes');
    if (data && data.length > 0) {
      const firstNote = data[0];
      console.log('[notesService] First note id:', firstNote.id, 'content type:', typeof firstNote.content, 'isArray:', Array.isArray(firstNote.content));
      if (Array.isArray(firstNote.content)) {
        console.log('[notesService] First note has', firstNote.content.length, 'blocks');
      }
    }
    return data as Note[];
  },

  // Get notes in a folder
  async getByFolder(folderId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('folder_id', folderId)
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
    console.log('[notesService] updateContent called for note:', id);

    // First verify user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('[notesService] User not authenticated');
      throw new Error('User not authenticated');
    }
    console.log('[notesService] Authenticated as:', user.id);

    const { data, error, count } = await supabase
      .from('notes')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id) // Explicitly match user_id for RLS
      .select('id, content')
      .single();

    if (error) {
      console.error('[notesService] Error updating content:', error);
      throw error;
    }

    if (!data) {
      console.error('[notesService] No data returned - note may not exist or RLS blocked');
      throw new Error('Failed to update note - no data returned');
    }

    console.log('[notesService] Content updated successfully, saved:', data.id);
  },

  // Delete note
  async delete(id: string): Promise<void> {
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
};
