import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert } from '@/integrations/supabase/types';

export type ResourceFolder = {
  id: string;
  name: string;
  position: number;
  subject_id: string;
  parent_id: string | null;
};

export type ResourceFile = {
  id: string;
  name: string;
  url: string;
  type: string;
  position: number;
  folder_id: string | null;
  created_at?: string | null;
};

export const resourcesService = {
  async getFolders(subjectId: string): Promise<ResourceFolder[]> {
    const { data, error } = await supabase
      .from('resource_folders')
      .select('id, name, position, subject_id, parent_id')
      .eq('subject_id', subjectId)
      .order('position', { ascending: true });

    if (error) throw error;
    return (data || []).map(f => ({
      id: f.id,
      name: f.name,
      position: f.position ?? 0,
      subject_id: f.subject_id,
      parent_id: f.parent_id ?? null,
    }));
  },

  async createFolder(subjectId: string, name: string, parentId?: string | null): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data: existing } = await supabase
      .from('resource_folders')
      .select('position')
      .eq('subject_id', subjectId)
      .order('position', { ascending: false })
      .limit(1);

    const position = (existing?.[0]?.position ?? -1) + 1;

    const { data, error } = await supabase.from('resource_folders').insert({
      user_id: user.id,
      subject_id: subjectId,
      parent_id: parentId ?? null,
      name,
      position,
      icon: 'folder',
      color: 'default',
    } satisfies TablesInsert<'resource_folders'>).select('id').single();
    if (error) throw error;
    return data.id;
  },

  async renameFolder(id: string, name: string): Promise<void> {
    const { error } = await supabase
      .from('resource_folders')
      .update({ name })
      .eq('id', id);
    if (error) throw error;
  },

  async deleteFolder(id: string): Promise<void> {
    // Move files out of this folder first
    await supabase.from('resource_files').update({ folder_id: null }).eq('folder_id', id);
    const { error } = await supabase.from('resource_folders').delete().eq('id', id);
    if (error) throw error;
  },

  async moveFileToFolder(fileId: string, folderId: string | null): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ folder_id: folderId })
      .eq('id', fileId);
    if (error) throw error;
  },

  async getFiles(subjectId: string): Promise<ResourceFile[]> {
    const { data, error } = await supabase
      .from('resource_files')
      .select('id, name, url, file_type, position, folder_id, created_at')
      .eq('subject_id', subjectId)
      .is('deleted_at', null)
      .order('position', { ascending: true });

    if (error) throw error;
    return (data || []).map(f => ({
      id: f.id,
      name: f.name,
      url: f.url,
      type: f.file_type,
      position: f.position ?? 0,
      folder_id: f.folder_id ?? null,
      created_at: f.created_at,
    }));
  },

  async createFiles(files: Array<{ subject_id: string; name: string; url: string; file_type?: string; position?: number; folder_id?: string | null }>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const rows = files.map(f => ({
      user_id: user.id,
      subject_id: f.subject_id,
      folder_id: f.folder_id ?? null,
      name: f.name,
      url: f.url,
      file_type: f.file_type || 'file',
      position: f.position ?? 0,
    } satisfies TablesInsert<'resource_files'>));

    const { error } = await supabase.from('resource_files').insert(rows);
    if (error) throw error;
  },

  async renameFile(id: string, name: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ name })
      .eq('id', id);
    if (error) throw error;
  },

  async reorderFiles(updates: Array<{ id: string; position: number }>): Promise<void> {
    const promises = updates.map(({ id, position }) =>
      supabase.from('resource_files').update({ position }).eq('id', id)
    );
    const results = await Promise.all(promises);
    const err = results.find(r => r.error)?.error;
    if (err) throw err;
  },

  async deleteFile(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },
};
