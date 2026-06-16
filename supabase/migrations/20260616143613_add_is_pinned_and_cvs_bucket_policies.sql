-- Add is_pinned column to jobs (used by admin panel pin feature)
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false;

-- CVs bucket: storage policies
-- Users can upload/manage their own CVs; no public read (private documents)
CREATE POLICY "cvs_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'cvs'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

CREATE POLICY "cvs_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'cvs'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

CREATE POLICY "cvs_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'cvs'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

CREATE POLICY "cvs_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'cvs'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );
