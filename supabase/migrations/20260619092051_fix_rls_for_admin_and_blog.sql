-- Fix profiles RLS: Allow admins to view all profiles
-- First, create a function to check if a user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN 
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = auth.uid()
  );
END;
$$;

-- Add policy for admins to read all profiles
CREATE POLICY "admin_read_all_profiles" ON profiles
  FOR SELECT TO authenticated
  USING (is_admin());

-- Add policy for admins to update all profiles
CREATE POLICY "admin_update_all_profiles" ON profiles
  FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Fix blog_posts RLS: Allow public read of published posts
CREATE POLICY "public_read_published_posts" ON blog_posts
  FOR SELECT TO public
  USING (status = 'published');

-- Allow authenticated users to update view count on published posts
CREATE POLICY "update_view_count_published" ON blog_posts
  FOR UPDATE TO authenticated
  USING (status = 'published')
  WITH CHECK (status = 'published');

-- Policy for authors to manage their own posts
CREATE POLICY "authors_manage_own_posts" ON blog_posts
  FOR ALL TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

-- Policy for admins to manage all posts
CREATE POLICY "admin_manage_all_posts" ON blog_posts
  FOR ALL TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Allow anyone to read published blog posts (for RSS, social crawlers, etc.)
CREATE POLICY "anon_read_published_posts" ON blog_posts
  FOR SELECT TO anon
  USING (status = 'published');