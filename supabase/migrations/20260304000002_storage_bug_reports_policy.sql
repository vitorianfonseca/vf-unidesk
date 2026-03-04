-- Create subject-files bucket (public, 50MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('subject-files', 'subject-files', true, 52428800)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to their own folder
CREATE POLICY "authenticated_upload_subject_files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'subject-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read of all files in the bucket
CREATE POLICY "public_read_subject_files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'subject-files');

-- Allow users to delete their own files
CREATE POLICY "authenticated_delete_own_subject_files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'subject-files'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
