import { supabase } from '@/integrations/supabase/client';
import type { File } from '@/types/subjects';

export const filesService = {
  // Get all files for a subject
  async getBySubject(subjectId: string): Promise<File[]> {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('subject_id', subjectId)
      .order('position');

    if (error) throw error;
    return data as File[];
  },

  // Get files in a folder
  async getByFolder(folderId: string): Promise<File[]> {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('folder_id', folderId)
      .order('position');

    if (error) throw error;
    return data as File[];
  },

  // Get single file by id
  async getById(id: string): Promise<File | null> {
    const { data, error } = await supabase
      .from('files')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data as File | null;
  },

  // Upload file to storage and create database record
  async upload(
    file: Blob,
    fileName: string,
    subjectId: string,
    folderId?: string,
    description?: string
  ): Promise<File> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Generate unique file path
    const fileExt = fileName.split('.').pop();
    const timestamp = Date.now();
    const storagePath = `${user.id}/${subjectId}/${timestamp}_${fileName}`;

    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('subject-files')
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Determine file type
    const fileType = this.getFileType(fileName);

    // Create database record
    const { data, error } = await supabase
      .from('files')
      .insert({
        subject_id: subjectId,
        folder_id: folderId,
        name: fileName,
        description,
        file_type: fileType,
        file_size: file.size,
        storage_path: storagePath,
        uploaded_by: user.id,
        position: 0,
      })
      .select()
      .single();

    if (error) {
      // Rollback storage upload if database insert fails
      await supabase.storage.from('subject-files').remove([storagePath]);
      throw error;
    }

    return data as File;
  },

  // Get file download URL
  async getDownloadUrl(storagePath: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from('subject-files')
      .createSignedUrl(storagePath, 3600); // 1 hour expiry

    if (error) throw error;
    return data.signedUrl;
  },

  // Get public URL (if file is public)
  getPublicUrl(storagePath: string): string {
    const { data } = supabase.storage
      .from('subject-files')
      .getPublicUrl(storagePath);

    return data.publicUrl;
  },

  // Update file metadata
  async update(id: string, updates: Partial<File>): Promise<File> {
    const { data, error } = await supabase
      .from('files')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as File;
  },

  // Delete file (removes from storage and database)
  async delete(id: string): Promise<void> {
    // Get file to get storage path
    const file = await this.getById(id);
    if (!file) throw new Error('File not found');

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('subject-files')
      .remove([file.storage_path]);

    if (storageError) throw storageError;

    // Delete from database
    const { error } = await supabase
      .from('files')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Move file to different folder
  async move(id: string, folderId: string | null, position?: number): Promise<File> {
    const updates: Partial<File> = { folder_id: folderId };
    if (position !== undefined) updates.position = position;

    const { data, error } = await supabase
      .from('files')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as File;
  },

  // Helper to determine file type from extension
  getFileType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();

    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
    const docExts = ['doc', 'docx', 'odt', 'txt', 'rtf'];
    const pdfExts = ['pdf'];
    const videoExts = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
    const audioExts = ['mp3', 'wav', 'ogg', 'flac'];
    const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz'];
    const codeExts = ['js', 'ts', 'tsx', 'jsx', 'py', 'java', 'cpp', 'c', 'html', 'css'];

    if (ext && imageExts.includes(ext)) return 'image';
    if (ext && docExts.includes(ext)) return 'document';
    if (ext && pdfExts.includes(ext)) return 'pdf';
    if (ext && videoExts.includes(ext)) return 'video';
    if (ext && audioExts.includes(ext)) return 'audio';
    if (ext && archiveExts.includes(ext)) return 'archive';
    if (ext && codeExts.includes(ext)) return 'code';

    return 'other';
  },
};
