-- Gap-fill migration: creates tables/columns that were applied via MCP in previous sessions
-- but have no local migration file. Required before dependent migrations can run.

-- audit_logs (referenced by migration 20260616090616)
CREATE TABLE IF NOT EXISTS audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  target_table TEXT NOT NULL DEFAULT '',
  target_id    UUID,
  action       TEXT NOT NULL DEFAULT '',
  changes      JSONB,
  ip_address   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- announcements (referenced by migration 20260616141547)
CREATE TABLE IF NOT EXISTS announcements (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT NOT NULL DEFAULT '',
  content    TEXT NOT NULL DEFAULT '',
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- moderation_queue (referenced by migration 20260616141547)
CREATE TABLE IF NOT EXISTS moderation_queue (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  target_type TEXT NOT NULL DEFAULT '',
  target_id   UUID,
  reason      TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','dismissed')),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- failed_login_attempts (referenced by migration 20260616141547)
CREATE TABLE IF NOT EXISTS failed_login_attempts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email        TEXT NOT NULL DEFAULT '',
  ip_address   TEXT,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- manual_payments (referenced by migration 20260616141547)
CREATE TABLE IF NOT EXISTS manual_payments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  package_id     UUID REFERENCES job_packages(id) ON DELETE SET NULL,
  amount         INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'bank',
  transaction_id TEXT DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  notes          TEXT DEFAULT '',
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- contact_submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL DEFAULT '',
  subject    TEXT NOT NULL DEFAULT '',
  message    TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread','read','resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon_insert_contact" ON contact_submissions FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "auth_insert_contact" ON contact_submissions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "admin_select_contact" ON contact_submissions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Add missing columns to jobs (needed by later migrations and seed)
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS employer_company_id UUID;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS show_salary BOOLEAN DEFAULT TRUE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS screening_questions TEXT[] DEFAULT '{}';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS responsibilities TEXT DEFAULT '';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS cover_letter TEXT DEFAULT '';

-- Add missing columns to job_applications (needed by seed migration)
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS cover_letter TEXT;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS screening_answers JSONB;

-- avatars storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT DO NOTHING;

-- avatars storage policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'avatars_insert') THEN
    CREATE POLICY "avatars_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'avatars_update') THEN
    CREATE POLICY "avatars_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'avatars_select') THEN
    CREATE POLICY "avatars_select" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
  END IF;
END $$;
