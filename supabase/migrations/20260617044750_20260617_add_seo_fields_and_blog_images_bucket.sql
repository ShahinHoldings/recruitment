-- Add SEO columns to blog_posts
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS meta_title TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS meta_description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS meta_keywords TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS canonical_url TEXT DEFAULT '';

-- Create blog-images storage bucket (public)
INSERT INTO storage.buckets (id, name, public) VALUES ('blog-images', 'blog-images', true) ON CONFLICT DO NOTHING;

-- Storage policies for blog-images
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'blog_images_insert') THEN
    CREATE POLICY "blog_images_insert" ON storage.objects
      FOR INSERT TO authenticated WITH CHECK (bucket_id = 'blog-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'blog_images_select') THEN
    CREATE POLICY "blog_images_select" ON storage.objects
      FOR SELECT USING (bucket_id = 'blog-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'blog_images_update') THEN
    CREATE POLICY "blog_images_update" ON storage.objects
      FOR UPDATE TO authenticated USING (bucket_id = 'blog-images');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'blog_images_delete') THEN
    CREATE POLICY "blog_images_delete" ON storage.objects
      FOR DELETE TO authenticated USING (bucket_id = 'blog-images');
  END IF;
END $$;
