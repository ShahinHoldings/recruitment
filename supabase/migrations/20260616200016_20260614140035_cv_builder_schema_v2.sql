
-- Extend profiles with CV personal info fields
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS father_name TEXT,
  ADD COLUMN IF NOT EXISTS mother_name TEXT,
  ADD COLUMN IF NOT EXISTS date_of_birth TEXT,
  ADD COLUMN IF NOT EXISTS gender TEXT,
  ADD COLUMN IF NOT EXISTS marital_status TEXT,
  ADD COLUMN IF NOT EXISTS nationality TEXT DEFAULT 'Bangladeshi',
  ADD COLUMN IF NOT EXISTS nid_number TEXT,
  ADD COLUMN IF NOT EXISTS religion TEXT,
  ADD COLUMN IF NOT EXISTS blood_group TEXT,
  ADD COLUMN IF NOT EXISTS current_address TEXT,
  ADD COLUMN IF NOT EXISTS permanent_address TEXT,
  ADD COLUMN IF NOT EXISTS career_objective TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS github_url TEXT,
  ADD COLUMN IF NOT EXISTS portfolio_url TEXT,
  ADD COLUMN IF NOT EXISTS profile_photo_url TEXT;

-- Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('cvs', 'cvs', true) ON CONFLICT DO NOTHING;

-- Education
CREATE TABLE IF NOT EXISTS cv_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  degree TEXT NOT NULL DEFAULT '',
  institution TEXT NOT NULL DEFAULT '',
  board_university TEXT,
  result TEXT,
  passing_year TEXT,
  duration TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE cv_education ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_education' AND policyname='edu_select') THEN
    CREATE POLICY "edu_select" ON cv_education FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "edu_insert" ON cv_education FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "edu_update" ON cv_education FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "edu_delete" ON cv_education FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Work Experience
CREATE TABLE IF NOT EXISTS cv_work_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  job_title TEXT NOT NULL DEFAULT '',
  company_name TEXT NOT NULL DEFAULT '',
  department TEXT,
  location TEXT,
  start_date TEXT,
  end_date TEXT,
  currently_working BOOLEAN DEFAULT FALSE,
  responsibilities TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE cv_work_experience ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_work_experience' AND policyname='exp_select') THEN
    CREATE POLICY "exp_select" ON cv_work_experience FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "exp_insert" ON cv_work_experience FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "exp_update" ON cv_work_experience FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "exp_delete" ON cv_work_experience FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Skills
CREATE TABLE IF NOT EXISTS cv_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  skill_name TEXT NOT NULL DEFAULT '',
  proficiency TEXT DEFAULT 'Intermediate',
  sort_order INTEGER DEFAULT 0
);
ALTER TABLE cv_skills ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_skills' AND policyname='skills_select') THEN
    CREATE POLICY "skills_select" ON cv_skills FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "skills_insert" ON cv_skills FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "skills_update" ON cv_skills FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "skills_delete" ON cv_skills FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Languages
CREATE TABLE IF NOT EXISTS cv_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  language TEXT NOT NULL DEFAULT '',
  proficiency TEXT DEFAULT 'Fluent',
  sort_order INTEGER DEFAULT 0
);
ALTER TABLE cv_languages ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_languages' AND policyname='lang_select') THEN
    CREATE POLICY "lang_select" ON cv_languages FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "lang_insert" ON cv_languages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "lang_update" ON cv_languages FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "lang_delete" ON cv_languages FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- Certifications
CREATE TABLE IF NOT EXISTS cv_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  course_name TEXT NOT NULL DEFAULT '',
  institute TEXT,
  year TEXT,
  duration TEXT,
  sort_order INTEGER DEFAULT 0
);
ALTER TABLE cv_certifications ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_certifications' AND policyname='cert_select') THEN
    CREATE POLICY "cert_select" ON cv_certifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "cert_insert" ON cv_certifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "cert_update" ON cv_certifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "cert_delete" ON cv_certifications FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;

-- References
CREATE TABLE IF NOT EXISTS cv_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  ref_name TEXT NOT NULL DEFAULT '',
  designation TEXT,
  company TEXT,
  phone TEXT,
  email TEXT,
  sort_order INTEGER DEFAULT 0
);
ALTER TABLE cv_references ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='cv_references' AND policyname='refs_select') THEN
    CREATE POLICY "refs_select" ON cv_references FOR SELECT TO authenticated USING (auth.uid() = user_id);
    CREATE POLICY "refs_insert" ON cv_references FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "refs_update" ON cv_references FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "refs_delete" ON cv_references FOR DELETE TO authenticated USING (auth.uid() = user_id);
  END IF;
END $$;
