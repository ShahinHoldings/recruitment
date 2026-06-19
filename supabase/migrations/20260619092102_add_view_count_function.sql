-- Fix view count update: allow anyone to update only view_count on published posts
-- We'll use a function to increment view count that bypasses RLS

CREATE OR REPLACE FUNCTION increment_blog_view_count(post_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE blog_posts 
  SET view_count = view_count + 1 
  WHERE id = post_id AND status = 'published';
END;
$$;

-- Grant execute permission to anon and authenticated users
GRANT EXECUTE ON FUNCTION increment_blog_view_count(uuid) TO anon;
GRANT EXECUTE ON FUNCTION increment_blog_view_count(uuid) TO authenticated;