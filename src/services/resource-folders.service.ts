import { supabase } from '@/integrations/supabase/client';
import type { Tables, TablesInsert } from '@/integrations/supabase/types';
import type { ResourceFile, ResourceFolder } from '@/components/subjects/ResourceFolderItem';

type DbResourceFolder = Tables<'resource_folders'>;
type DbResourceFile = Tables<'resource_files'>;

export const resourceFoldersService = {
  // Get all resource files for the current user (flat list for search)
  async getAllFiles(): Promise<ResourceFile[]> {
    const { data, error } = await supabase
      .from('resource_files')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(f => ({ id: f.id, name: f.name, url: f.url, type: f.file_type }));
  },

  // Get all resource folders and files for a subject, built as a tree
  async getBySubject(subjectId: string): Promise<{ folders: ResourceFolder[]; rootFiles: ResourceFile[] }> {
    const [{ data: folders, error: foldersError }, { data: files, error: filesError }] = await Promise.all([
      supabase
        .from('resource_folders')
        .select('*')
        .eq('subject_id', subjectId)
        .order('position'),
      supabase
        .from('resource_files')
        .select('*')
        .eq('subject_id', subjectId)
        .order('created_at'),
    ]);

    if (foldersError) throw foldersError;
    if (filesError) throw filesError;

    const dbFolders = (folders || []) as DbResourceFolder[];
    const dbFiles = ((files || []) as DbResourceFile[]).filter(f => !f.deleted_at);

    // Build tree
    const buildTree = (parentId: string | null): ResourceFolder[] => {
      return dbFolders
        .filter(f => f.parent_id === parentId)
        .map(folder => ({
          id: folder.id,
          name: folder.name,
          icon: folder.icon,
          color: folder.color,
          parentId: folder.parent_id,
          files: dbFiles
            .filter(f => f.folder_id === folder.id)
            .map(f => ({ id: f.id, name: f.name, url: f.url, type: f.file_type })),
          subfolders: buildTree(folder.id),
        }));
    };

    const rootFiles: ResourceFile[] = dbFiles
      .filter(f => !f.folder_id)
      .map(f => ({ id: f.id, name: f.name, url: f.url, type: f.file_type }));

    return { folders: buildTree(null), rootFiles };
  },

  // Create a resource folder
  async createFolder(data: {
    subject_id: string;
    parent_id?: string | null;
    name: string;
    icon?: string;
    color?: string;
  }): Promise<DbResourceFolder> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data: folder, error } = await supabase
      .from('resource_folders')
      .insert({
        user_id: user.id,
        subject_id: data.subject_id,
        parent_id: data.parent_id || null,
        name: data.name,
        icon: data.icon || 'folder',
        color: data.color || '#888888',
      } satisfies TablesInsert<'resource_folders'>)
      .select()
      .single();

    if (error) throw error;
    return folder as DbResourceFolder;
  },

  // Delete a resource folder (cascade handled by DB)
  async deleteFolder(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_folders')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Create a resource file record
  async createFile(data: {
    subject_id: string;
    folder_id?: string | null;
    name: string;
    url: string;
    file_type?: string;
  }): Promise<DbResourceFile> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data: file, error } = await supabase
      .from('resource_files')
      .insert({
        user_id: user.id,
        subject_id: data.subject_id,
        folder_id: data.folder_id || null,
        name: data.name,
        url: data.url,
        file_type: data.file_type || 'file',
      } satisfies TablesInsert<'resource_files'>)
      .select()
      .single();

    if (error) throw error;
    return file as DbResourceFile;
  },

  // Create multiple resource files at once
  async createFiles(files: Array<{
    subject_id: string;
    folder_id?: string | null;
    name: string;
    url: string;
    file_type?: string;
  }>): Promise<DbResourceFile[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const rows = files.map(f => ({
      user_id: user.id,
      subject_id: f.subject_id,
      folder_id: f.folder_id || null,
      name: f.name,
      url: f.url,
      file_type: f.file_type || 'file',
    }));

    const { data, error } = await supabase
      .from('resource_files')
      .insert(rows)
      .select();

    if (error) throw error;
    return (data || []) as DbResourceFile[];
  },

  // Rename a resource file
  async renameFile(id: string, name: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ name })
      .eq('id', id);

    if (error) throw error;
  },

  // Move a resource file to a different folder
  async moveFile(id: string, targetFolderId: string | null): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ folder_id: targetFolderId })
      .eq('id', id);

    if (error) throw error;
  },

  // Soft-delete a resource file (moves to trash)
  async deleteFile(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;
  },

  // Get trashed resource files for a subject (deleted within the last 15 days)
  async getTrashedFiles(subjectId: string): Promise<{ id: string; name: string; url: string; type: string; deleted_at: string }[]> {
    const cutoff = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('resource_files')
      .select('id, name, url, file_type, deleted_at')
      .eq('subject_id', subjectId)
      .not('deleted_at', 'is', null)
      .gte('deleted_at', cutoff)
      .order('deleted_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(f => ({ id: f.id, name: f.name, url: f.url, type: f.file_type, deleted_at: f.deleted_at! }));
  },

  // Restore a trashed resource file
  async restoreFile(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .update({ deleted_at: null })
      .eq('id', id);

    if (error) throw error;
  },

  // Permanently delete a resource file (hard-delete)
  async permanentDeleteFile(id: string): Promise<void> {
    const { error } = await supabase
      .from('resource_files')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Migrate data from localStorage to Supabase (one-time)
  async migrateFromLocalStorage(
    subjectId: string,
    folders: ResourceFolder[],
    rootFiles: ResourceFile[],
  ): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Recursively insert folders and their files
    const insertFolder = async (folder: ResourceFolder, parentId: string | null) => {
      const { data: created, error } = await supabase
        .from('resource_folders')
        .insert({
          user_id: user.id,
          subject_id: subjectId,
          parent_id: parentId,
          name: folder.name,
          icon: folder.icon || 'folder',
          color: folder.color || '#888888',
        })
        .select()
        .single();

      if (error) throw error;

      // Insert files for this folder
      if (folder.files.length > 0) {
        const fileRows = folder.files.map(f => ({
          user_id: user.id,
          subject_id: subjectId,
          folder_id: created.id,
          name: f.name,
          url: f.url,
          file_type: f.type || 'file',
        }));

        const { error: filesError } = await supabase
          .from('resource_files')
          .insert(fileRows);

        if (filesError) throw filesError;
      }

      // Recursively insert subfolders
      for (const subfolder of folder.subfolders) {
        await insertFolder(subfolder, created.id);
      }
    };

    // Insert all top-level folders
    for (const folder of folders) {
      await insertFolder(folder, null);
    }

    // Insert root files (no folder)
    if (rootFiles.length > 0) {
      const rootFileRows = rootFiles.map(f => ({
        user_id: user.id,
        subject_id: subjectId,
        folder_id: null,
        name: f.name,
        url: f.url,
        file_type: f.type || 'file',
      }));

      const { error } = await supabase
        .from('resource_files')
        .insert(rootFileRows);

      if (error) throw error;
    }
  },
};
