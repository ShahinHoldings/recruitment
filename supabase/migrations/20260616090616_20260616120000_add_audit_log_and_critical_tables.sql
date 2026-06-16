-- Fix audit_logs table: rename target_table to target_type and enable RLS
ALTER TABLE audit_logs
RENAME COLUMN target_table TO target_type;

-- Enable RLS on audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for audit_logs: only admin_users can select, service role can insert
CREATE POLICY "admin_users_can_view_audit_logs" ON audit_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

CREATE POLICY "service_role_can_insert_audit_logs" ON audit_logs
  FOR INSERT
  WITH CHECK (true);

-- Create profile_views table
CREATE TABLE IF NOT EXISTS profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on profile_views
ALTER TABLE profile_views ENABLE ROW LEVEL SECURITY;

-- RLS policies for profile_views: viewers can insert, profile owners can see who viewed them
CREATE POLICY "viewers_can_insert_profile_views" ON profile_views
  FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

CREATE POLICY "profile_owners_can_view_their_viewers" ON profile_views
  FOR SELECT
  USING (auth.uid() = profile_id);

CREATE POLICY "viewers_can_see_their_own_views" ON profile_views
  FOR SELECT
  USING (auth.uid() = viewer_id);

-- Add missing columns to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS expected_salary_max INTEGER;

-- Add missing column to companies table
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS cover_photo_url TEXT;

-- Add missing columns to job_applications table
ALTER TABLE job_applications
ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'portal' CHECK (source IN ('portal', 'uploaded_cv')),
ADD COLUMN IF NOT EXISTS withdrawn_at TIMESTAMPTZ;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target_type_target_id ON audit_logs(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profile_views_viewer_id ON profile_views(viewer_id);
CREATE INDEX IF NOT EXISTS idx_profile_views_profile_id ON profile_views(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_views_viewed_at ON profile_views(viewed_at DESC);
