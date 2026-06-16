-- Extend existing companies table with new fields
ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS logo_url TEXT,
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS industry TEXT,
  ADD COLUMN IF NOT EXISTS size TEXT,
  ADD COLUMN IF NOT EXISTS type TEXT,
  ADD COLUMN IF NOT EXISTS founded_year INTEGER,
  ADD COLUMN IF NOT EXISTS location_district TEXT,
  ADD COLUMN IF NOT EXISTS location_division TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS facebook_url TEXT,
  ADD COLUMN IF NOT EXISTS culture_tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS profile_views INTEGER NOT NULL DEFAULT 0;

-- Add unique constraint on slug (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'companies_slug_key') THEN
    ALTER TABLE companies ADD CONSTRAINT companies_slug_key UNIQUE (slug);
  END IF;
END $$;

-- Enable RLS if not already
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'companies' AND policyname = 'companies_select_all') THEN
    CREATE POLICY "companies_select_all" ON companies FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'companies' AND policyname = 'companies_insert_own') THEN
    CREATE POLICY "companies_insert_own" ON companies FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'companies' AND policyname = 'companies_update_own') THEN
    CREATE POLICY "companies_update_own" ON companies FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'companies' AND policyname = 'companies_delete_own') THEN
    CREATE POLICY "companies_delete_own" ON companies FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Add status and requirements to jobs if missing
ALTER TABLE jobs
  ADD COLUMN IF NOT EXISTS requirements TEXT DEFAULT '';

-- Company followers
CREATE TABLE IF NOT EXISTS company_followers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (company_id, user_id)
);

ALTER TABLE company_followers ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'company_followers' AND policyname = 'followers_select_all') THEN
    CREATE POLICY "followers_select_all" ON company_followers FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'company_followers' AND policyname = 'followers_insert_own') THEN
    CREATE POLICY "followers_insert_own" ON company_followers FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'company_followers' AND policyname = 'followers_delete_own') THEN
    CREATE POLICY "followers_delete_own" ON company_followers FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Storage bucket for company logos
INSERT INTO storage.buckets (id, name, public) VALUES ('company-logos', 'company-logos', true) ON CONFLICT DO NOTHING;

-- Storage policies for company-logos
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'company_logos_insert') THEN
    CREATE POLICY "company_logos_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'company-logos');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'company_logos_update') THEN
    CREATE POLICY "company_logos_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'company-logos');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'company_logos_select_pub') THEN
    CREATE POLICY "company_logos_select_pub" ON storage.objects FOR SELECT USING (bucket_id = 'company-logos');
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);
CREATE INDEX IF NOT EXISTS idx_companies_slug ON companies(slug);
CREATE INDEX IF NOT EXISTS idx_jobs_employer_company_id ON jobs(employer_company_id);
