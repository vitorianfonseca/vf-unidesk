import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert } from '@/integrations/supabase/types';

export type ResourceFile = {
  id: string;
  name: string;
  url: string;
  type: string;
  created_at?: string;
};

export const resourcesService = {
  async getFiles(subjectId: string): Promise<ResourceFile[]> {
    const { data, error } = await supabase
      .from('resource_files')
      .select('id, name, url, file_type, created_at')
      .eq('subject_id', subjectId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(f => ({ id: f.id, name: f.name, url: f.url, type: f.file_type, created_at: f.created_at }));
  },

  async createFiles(files: Array<{ subject_id: string; name: string; url: string; file_type?: string }>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const rows = files.map(f => ({
      user_id: user.id,
      subject_id: f.subject_id,
      folder_id: null,
      name: f.name,
      url: f.url,
      file_type: f.file_type || 'file',
    } satisfies TablesInsert<'resource_files'>));

    const { error } = await supabase.from('resource_files').insert(rows);
    if (error) throw error;
  },

  async deleteFile(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },
};
