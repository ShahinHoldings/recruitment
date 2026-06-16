
-- ============================================================
-- recruitment.bd — Full Schema
-- ============================================================

-- 1. PROFILES (extends Supabase auth.users)
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  phone       TEXT,
  district    TEXT,
  education   TEXT,
  preferred_category TEXT,
  cv_url      TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);


-- 2. JOBS
CREATE TABLE jobs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          TEXT UNIQUE NOT NULL,
  title_en      TEXT NOT NULL,
  title_bn      TEXT NOT NULL,
  org_name      TEXT NOT NULL,
  org_name_bn   TEXT NOT NULL,
  org_type      TEXT NOT NULL CHECK (org_type IN ('govt','bank','ngo','private')),
  category      TEXT NOT NULL,
  location      TEXT NOT NULL,
  vacancies     INTEGER NOT NULL DEFAULT 1,
  salary_min    INTEGER NOT NULL DEFAULT 0,
  salary_max    INTEGER NOT NULL DEFAULT 0,
  deadline      DATE NOT NULL,
  posted_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  description   TEXT NOT NULL DEFAULT '',
  education_req TEXT NOT NULL DEFAULT '',
  experience_req TEXT NOT NULL DEFAULT '',
  age_limit     TEXT NOT NULL DEFAULT '',
  gender        TEXT DEFAULT 'Both',
  how_to_apply  TEXT NOT NULL DEFAULT '',
  is_featured   BOOLEAN NOT NULL DEFAULT FALSE,
  logo_color    TEXT NOT NULL DEFAULT '#006A4E',
  logo_initials TEXT NOT NULL DEFAULT 'ORG',
  view_count    INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- Public can read all jobs
CREATE POLICY "public_select_jobs" ON jobs FOR SELECT
  TO anon, authenticated USING (TRUE);
-- Authenticated users can insert (employer posting)
CREATE POLICY "auth_insert_jobs" ON jobs FOR INSERT
  TO authenticated WITH CHECK (TRUE);
-- Authenticated users can update own-posted jobs — simplified: service role handles seeding
CREATE POLICY "auth_update_jobs" ON jobs FOR UPDATE
  TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "auth_delete_jobs" ON jobs FOR DELETE
  TO authenticated USING (TRUE);


-- 3. SAVED JOBS
CREATE TABLE saved_jobs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id     UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, job_id)
);

ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_saved" ON saved_jobs FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_saved" ON saved_jobs FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_saved" ON saved_jobs FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_saved" ON saved_jobs FOR DELETE
  TO authenticated USING (auth.uid() = user_id);


-- 4. JOB APPLICATIONS
CREATE TABLE job_applications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id     UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  status     TEXT NOT NULL DEFAULT 'Applied' CHECK (status IN ('Applied','Shortlisted','Rejected')),
  applied_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, job_id)
);

ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_applications" ON job_applications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_applications" ON job_applications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_applications" ON job_applications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_applications" ON job_applications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);


-- 5. JOB ALERTS
CREATE TABLE job_alerts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  keywords      TEXT DEFAULT '',
  categories    TEXT[] DEFAULT '{}',
  district      TEXT DEFAULT '',
  sms_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id)
);

ALTER TABLE job_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_alerts" ON job_alerts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_alerts" ON job_alerts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_alerts" ON job_alerts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_alerts" ON job_alerts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);


-- 6. AUTO-UPDATE updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_job_alerts_updated_at
  BEFORE UPDATE ON job_alerts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 7. USEFUL INDEXES
CREATE INDEX idx_jobs_category     ON jobs(category);
CREATE INDEX idx_jobs_org_type     ON jobs(org_type);
CREATE INDEX idx_jobs_deadline     ON jobs(deadline);
CREATE INDEX idx_jobs_posted_date  ON jobs(posted_date DESC);
CREATE INDEX idx_jobs_is_featured  ON jobs(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_jobs_slug         ON jobs(slug);
CREATE INDEX idx_saved_user        ON saved_jobs(user_id);
CREATE INDEX idx_applications_user ON job_applications(user_id);
