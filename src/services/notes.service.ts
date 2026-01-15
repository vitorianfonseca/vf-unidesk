import { supabase } from '@/integrations/supabase/client';
import type { Note, NoteCollaborator, NoteVersion } from '@/types/subjects';
import type { Json } from '@/integrations/supabase/types';

export const notesService = {
  // Get all notes for a subject
  async getBySubject(subjectId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .order('position');

    if (error) throw error;
    return data as Note[];
  },

  // Get notes in a folder
  async getByFolder(folderId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('folder_id', folderId)
      .order('position');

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
  async create(note: Omit<Note, 'id' | 'created_at' | 'updated_at' | 'last_edited_at' | 'created_by' | 'updated_by'>): Promise<Note> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('notes')
      .insert({
        ...note,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    // Auto-add creator as owner collaborator
    await this.addCollaborator(data.id, user.id, 'owner');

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
    const { error } = await supabase
      .from('notes')
      .update({ content })
      .eq('id', id);

    if (error) throw error;
  },

  // Delete note
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Toggle pin status
  async togglePin(id: string): Promise<Note> {
    const note = await this.getById(id);
    if (!note) throw new Error('Note not found');

    const { data, error } = await supabase
      .from('notes')
      .update({ is_pinned: !note.is_pinned })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Move note to different folder
  async move(id: string, folderId: string | null, position?: number): Promise<Note> {
    const updates: Partial<Note> = { folder_id: folderId };
    if (position !== undefined) updates.position = position;

    const { data, error } = await supabase
      .from('notes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  },

  // Get note collaborators
  async getCollaborators(noteId: string): Promise<NoteCollaborator[]> {
    const { data, error } = await supabase
      .from('note_collaborators')
      .select('*')
      .eq('note_id', noteId);

    if (error) throw error;
    return data as NoteCollaborator[];
  },

  // Add collaborator to note
  async addCollaborator(
    noteId: string,
    userId: string,
    role: 'owner' | 'editor' | 'viewer' = 'editor'
  ): Promise<NoteCollaborator> {
    const { data, error } = await supabase
      .from('note_collaborators')
      .insert({
        note_id: noteId,
        user_id: userId,
        role,
      })
      .select()
      .single();

    if (error) throw error;
    return data as NoteCollaborator;
  },

  // Update collaborator role
  async updateCollaboratorRole(
    noteId: string,
    userId: string,
    role: 'owner' | 'editor' | 'viewer'
  ): Promise<NoteCollaborator> {
    const { data, error } = await supabase
      .from('note_collaborators')
      .update({ role })
      .eq('note_id', noteId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as NoteCollaborator;
  },

  // Remove collaborator
  async removeCollaborator(noteId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('note_collaborators')
      .delete()
      .eq('note_id', noteId)
      .eq('user_id', userId);

    if (error) throw error;
  },

  // Update collaborator presence (for real-time collaboration)
  async updatePresence(noteId: string, cursorPosition?: Json): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('note_collaborators')
      .update({
        cursor_position: cursorPosition,
        last_seen_at: new Date().toISOString(),
      })
      .eq('note_id', noteId)
      .eq('user_id', user.id);

    if (error) throw error;
  },

  // Get note versions (history)
  async getVersions(noteId: string, limit = 10): Promise<NoteVersion[]> {
    const { data, error } = await supabase
      .from('note_versions')
      .select('*')
      .eq('note_id', noteId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as NoteVersion[];
  },

  // Restore note to a previous version
  async restoreVersion(noteId: string, versionId: string): Promise<Note> {
    const { data: version, error: versionError } = await supabase
      .from('note_versions')
      .select('*')
      .eq('id', versionId)
      .single();

    if (versionError) throw versionError;

    const { data, error } = await supabase
      .from('notes')
      .update({
        content: version.content,
        title: version.title || 'Untitled',
      })
      .eq('id', noteId)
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

  // Subscribe to collaborator presence
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  subscribeToPresence(noteId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`note-presence-${noteId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'note_collaborators',
          filter: `note_id=eq.${noteId}`,
        },
        callback
      )
      .subscribe();
  },

  // Search notes by title or content
  async search(subjectId: string, query: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('subject_id', subjectId)
      .textSearch('title', query, {
        type: 'websearch',
        config: 'english',
      });

    if (error) throw error;
    return data as Note[];
  },
};
