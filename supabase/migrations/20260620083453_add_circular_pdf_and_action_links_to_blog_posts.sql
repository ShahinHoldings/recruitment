ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS circular_pdf text,
  ADD COLUMN IF NOT EXISTS official_website text,
  ADD COLUMN IF NOT EXISTS apply_online_url text;
