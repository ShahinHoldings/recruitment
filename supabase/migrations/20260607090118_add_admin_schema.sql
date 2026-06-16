
-- ============================================================
-- recruitment.bd — Admin Extension Schema
-- ============================================================

-- 1. ADMIN USERS
CREATE TABLE admin_users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'moderator')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
-- Only admins can read admin_users (checked via service role in edge fn / policies below)
CREATE POLICY "admin_users_select" ON admin_users FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "admin_users_insert" ON admin_users FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin_users_update" ON admin_users FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin_users_delete" ON admin_users FOR DELETE
  TO authenticated USING (auth.uid() = user_id);


-- 2. BLOG POSTS (Job News)
CREATE TABLE blog_posts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT UNIQUE NOT NULL,
  title        TEXT NOT NULL,
  title_bn     TEXT DEFAULT '',
  excerpt      TEXT DEFAULT '',
  excerpt_bn   TEXT DEFAULT '',
  content      TEXT NOT NULL DEFAULT '',
  content_bn   TEXT DEFAULT '',
  cover_image  TEXT DEFAULT '',
  category     TEXT DEFAULT 'news' CHECK (category IN ('news','circular','tips','notice','featured')),
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  author_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name  TEXT DEFAULT 'recruitment.bd',
  tags         TEXT[] DEFAULT '{}',
  view_count   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Public can read published posts
CREATE POLICY "public_select_blog" ON blog_posts FOR SELECT
  TO anon, authenticated USING (status = 'published');
-- Authenticated (admin) can do everything
CREATE POLICY "auth_insert_blog" ON blog_posts FOR INSERT
  TO authenticated WITH CHECK (TRUE);
CREATE POLICY "auth_update_blog" ON blog_posts FOR UPDATE
  TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "auth_delete_blog" ON blog_posts FOR DELETE
  TO authenticated USING (TRUE);

CREATE INDEX idx_blog_status      ON blog_posts(status);
CREATE INDEX idx_blog_published   ON blog_posts(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_blog_category    ON blog_posts(category);

CREATE TRIGGER trg_blog_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 3. COMPANIES
CREATE TABLE companies (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  name_bn        TEXT DEFAULT '',
  org_type       TEXT NOT NULL DEFAULT 'private' CHECK (org_type IN ('govt','bank','ngo','private')),
  website        TEXT DEFAULT '',
  logo_color     TEXT NOT NULL DEFAULT '#006A4E',
  logo_initials  TEXT NOT NULL DEFAULT 'CO',
  contact_email  TEXT DEFAULT '',
  contact_phone  TEXT DEFAULT '',
  district       TEXT DEFAULT '',
  description    TEXT DEFAULT '',
  verified       BOOLEAN NOT NULL DEFAULT FALSE,
  active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_select_companies" ON companies FOR SELECT
  TO anon, authenticated USING (active = TRUE);
CREATE POLICY "auth_insert_companies" ON companies FOR INSERT
  TO authenticated WITH CHECK (TRUE);
CREATE POLICY "auth_update_companies" ON companies FOR UPDATE
  TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "auth_delete_companies" ON companies FOR DELETE
  TO authenticated USING (TRUE);

CREATE INDEX idx_companies_org_type ON companies(org_type);
CREATE INDEX idx_companies_verified ON companies(verified) WHERE verified = TRUE;

CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 4. JOB PACKAGES (pricing plans)
CREATE TABLE job_packages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL,
  price        INTEGER NOT NULL DEFAULT 0,
  duration_days INTEGER NOT NULL DEFAULT 30,
  is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  max_jobs     INTEGER NOT NULL DEFAULT 1,
  features     TEXT[] DEFAULT '{}',
  active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_select_packages" ON job_packages FOR SELECT
  TO anon, authenticated USING (active = TRUE);
CREATE POLICY "auth_insert_packages" ON job_packages FOR INSERT
  TO authenticated WITH CHECK (TRUE);
CREATE POLICY "auth_update_packages" ON job_packages FOR UPDATE
  TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "auth_delete_packages" ON job_packages FOR DELETE
  TO authenticated USING (TRUE);


-- 5. PAYMENTS
CREATE TABLE payments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  job_id       UUID REFERENCES jobs(id) ON DELETE SET NULL,
  package_id   UUID REFERENCES job_packages(id) ON DELETE SET NULL,
  amount       INTEGER NOT NULL DEFAULT 0,
  currency     TEXT NOT NULL DEFAULT 'BDT',
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','failed','refunded')),
  method       TEXT DEFAULT 'bkash' CHECK (method IN ('bkash','nagad','rocket','card','teletalk','bank')),
  transaction_id TEXT DEFAULT '',
  payer_name   TEXT DEFAULT '',
  payer_phone  TEXT DEFAULT '',
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_payments" ON payments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_payments" ON payments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_payments" ON payments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_payments" ON payments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created ON payments(created_at DESC);

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 6. SUBSCRIPTIONS
CREATE TABLE subscriptions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  package_id   UUID REFERENCES job_packages(id) ON DELETE SET NULL,
  payment_id   UUID REFERENCES payments(id) ON DELETE SET NULL,
  company_name TEXT DEFAULT '',
  plan_name    TEXT NOT NULL DEFAULT 'free',
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','cancelled','pending')),
  start_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date     DATE NOT NULL,
  jobs_used    INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_subs" ON subscriptions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_subs" ON subscriptions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_subs" ON subscriptions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_subs" ON subscriptions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX idx_subs_status ON subscriptions(status);

CREATE TRIGGER trg_subs_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- 7. SITE SETTINGS
CREATE TABLE site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '',
  label      TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_select_settings" ON site_settings FOR SELECT
  TO anon, authenticated USING (TRUE);
CREATE POLICY "auth_insert_settings" ON site_settings FOR INSERT
  TO authenticated WITH CHECK (TRUE);
CREATE POLICY "auth_update_settings" ON site_settings FOR UPDATE
  TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "auth_delete_settings" ON site_settings FOR DELETE
  TO authenticated USING (TRUE);

-- 8. SEED DEFAULT DATA

-- Default packages
INSERT INTO job_packages (name, price, duration_days, is_featured, max_jobs, features) VALUES
  ('Free', 0, 30, FALSE, 1, ARRAY['30 days listing','Basic visibility','Email support']),
  ('Standard', 500, 60, FALSE, 3, ARRAY['60 days listing','Higher visibility','SMS alerts']),
  ('Featured', 1500, 90, TRUE, 10, ARRAY['90 days + Featured badge','Homepage placement','Priority support']);

-- Default site settings
INSERT INTO site_settings (key, value, label) VALUES
  ('site_name', 'recruitment.bd', 'Site Name'),
  ('site_tagline', 'Job Recruitment Circulars – চাকরির নিয়োগ বিজ্ঞপ্তি', 'Site Tagline'),
  ('contact_email', 'info@recruitment.bd', 'Contact Email'),
  ('contact_phone', '+880 1700-000000', 'Contact Phone'),
  ('sms_alerts_enabled', 'true', 'SMS Alerts Enabled'),
  ('email_alerts_enabled', 'true', 'Email Alerts Enabled'),
  ('free_job_posting', 'true', 'Allow Free Job Posting'),
  ('maintenance_mode', 'false', 'Maintenance Mode'),
  ('jobs_per_page', '10', 'Jobs Per Page'),
  ('featured_jobs_limit', '6', 'Featured Jobs Limit');
