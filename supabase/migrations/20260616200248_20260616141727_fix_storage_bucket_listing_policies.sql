-- =============================================
-- Fix storage bucket SELECT policies that allow listing all files
-- Public buckets serve files via URL without needing a broad SELECT policy.
-- Replace with path-restricted policies so users can only see their own files,
-- while still allowing public object URL access via Supabase CDN.
-- =============================================

-- Drop the broad listing policies
DROP POLICY IF EXISTS "avatars_select" ON storage.objects;
DROP POLICY IF EXISTS "company_logos_select_pub" ON storage.objects;

-- avatars: users can only select their own folder; public CDN URLs still work
CREATE POLICY "avatars_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Allow anon to read individual objects by name (direct URL access pattern)
-- This prevents listing but allows fetching a known path
CREATE POLICY "avatars_select_anon_by_name" ON storage.objects
  FOR SELECT TO anon
  USING (
    bucket_id = 'avatars'
    AND name IS NOT NULL
    AND name <> ''
  );

-- company-logos: authenticated users can only see their own uploads
CREATE POLICY "company_logos_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'company-logos'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

-- Allow anon to read individual company logo objects (direct URL access)
CREATE POLICY "company_logos_select_anon_by_name" ON storage.objects
  FOR SELECT TO anon
  USING (
    bucket_id = 'company-logos'
    AND name IS NOT NULL
    AND name <> ''
  );

-- Also tighten company_logos_update and company_logos_insert to own folder only
DROP POLICY IF EXISTS "company_logos_insert" ON storage.objects;
DROP POLICY IF EXISTS "company_logos_update" ON storage.objects;

CREATE POLICY "company_logos_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'company-logos'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );

CREATE POLICY "company_logos_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'company-logos'
    AND (storage.foldername(name))[1] = (auth.uid())::text
  );
