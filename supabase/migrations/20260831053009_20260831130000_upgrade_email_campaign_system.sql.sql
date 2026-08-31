/*
# Email Campaign System Upgrade — Branding, Settings, Auto-Sync

## Purpose
Upgrades the email campaign system to support Mailchimp-style features: sender branding (logo, company details, address), email templates, API provider settings, and automatic subscriber sync from registered job seekers.

## Changes

### 1. email_campaigns — new columns
- `from_name` (text, nullable) — sender display name override
- `from_email` (text, nullable) — sender email override
- `template_id` (text, nullable) — template used ('blank', 'newsletter', 'promotion', 'announcement')
- `preheader_text` (text, nullable) — preview text shown in inbox
- `logo_url` (text, nullable) — logo image URL for this campaign
- `footer_address` (text, nullable) — physical address for footer
- `footer_company` (text, nullable) — company name for footer
- `footer_website` (text, nullable) — website URL for footer

### 2. email_settings — new table
Stores global email configuration managed from admin panel.
- `id` (int, primary key, always 1 — singleton)
- `provider` (text, default 'resend') — email API provider: 'resend', 'smtp', 'none'
- `api_key` (text, nullable) — API key for the email provider
- `from_email` (text, default 'noreply@recruitment.bd')
- `from_name` (text, default 'recruitment.bd')
- `reply_to` (text, nullable)
- `logo_url` (text, nullable)
- `company_name` (text, default 'recruitment.bd')
- `company_address` (text, nullable)
- `company_website` (text, default 'https://recruitment.bd')
- `company_phone` (text, nullable)
- `primary_color` (text, default '#006A4E')
- `updated_at` (timestamptz, default now())

### 3. email_templates — new table
Pre-built email templates admins can create and reuse.
- `id` (uuid, primary key)
- `name` (text, not null)
- `description` (text, nullable)
- `body_html` (text, not null)
- `category` (text, default 'general') — 'newsletter', 'promotion', 'announcement', 'general'
- `created_at` (timestamptz, default now())

### 4. Auto-sync trigger
A function `sync_jobseeker_subscribers()` that inserts/updates email_subscribers for every profile with account_type='jobseeker' that has a matching auth.users email. Called manually or from app code.

### Security
- email_settings: admin-only CRUD via is_admin() function (already exists).
- email_templates: admin-only CRUD.
- email_subscribers: INSERT policy updated to allow anon to insert (for public subscribe form). SELECT stays admin-only so subscriber list is private.
*/

-- 1. Add columns to email_campaigns
ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS from_name text,
  ADD COLUMN IF NOT EXISTS from_email text,
  ADD COLUMN IF NOT EXISTS template_id text DEFAULT 'blank',
  ADD COLUMN IF NOT EXISTS preheader_text text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS footer_address text,
  ADD COLUMN IF NOT EXISTS footer_company text,
  ADD COLUMN IF NOT EXISTS footer_website text;

-- 2. Create email_settings table
CREATE TABLE IF NOT EXISTS public.email_settings (
  id integer PRIMARY KEY DEFAULT 1,
  provider text NOT NULL DEFAULT 'resend' CHECK (provider IN ('resend', 'smtp', 'none')),
  api_key text,
  from_email text NOT NULL DEFAULT 'noreply@recruitment.bd',
  from_name text NOT NULL DEFAULT 'recruitment.bd',
  reply_to text,
  logo_url text,
  company_name text NOT NULL DEFAULT 'recruitment.bd',
  company_address text,
  company_website text DEFAULT 'https://recruitment.bd',
  company_phone text,
  primary_color text NOT NULL DEFAULT '#006A4E',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT email_settings_singleton CHECK (id = 1)
);

ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_select_email_settings" ON public.email_settings;
CREATE POLICY "admin_select_email_settings" ON public.email_settings
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_email_settings" ON public.email_settings;
CREATE POLICY "admin_insert_email_settings" ON public.email_settings
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_email_settings" ON public.email_settings;
CREATE POLICY "admin_update_email_settings" ON public.email_settings
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_email_settings" ON public.email_settings;
CREATE POLICY "admin_delete_email_settings" ON public.email_settings
  FOR DELETE TO authenticated USING (public.is_admin());

-- Seed default settings row
INSERT INTO public.email_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 3. Create email_templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  body_html text NOT NULL,
  category text NOT NULL DEFAULT 'general' CHECK (category IN ('newsletter', 'promotion', 'announcement', 'general')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_select_email_templates" ON public.email_templates;
CREATE POLICY "admin_select_email_templates" ON public.email_templates
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_email_templates" ON public.email_templates;
CREATE POLICY "admin_insert_email_templates" ON public.email_templates
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_email_templates" ON public.email_templates;
CREATE POLICY "admin_update_email_templates" ON public.email_templates
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_email_templates" ON public.email_templates;
CREATE POLICY "admin_delete_email_templates" ON public.email_templates
  FOR DELETE TO authenticated USING (public.is_admin());

-- 4. Allow anon INSERT on email_subscribers (for public subscribe form)
-- Drop existing insert policy and recreate with anon included
DROP POLICY IF EXISTS "admin_insert_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_insert_email_subscribers" ON public.email_subscribers
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Also allow anon to update subscribed status (for unsubscribe link)
DROP POLICY IF EXISTS "admin_update_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_update_email_subscribers" ON public.email_subscribers
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- 5. Sync function — call to refresh subscribers from all registered users
CREATE OR REPLACE FUNCTION public.sync_jobseeker_subscribers()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inserted_count integer;
BEGIN
  INSERT INTO public.email_subscribers (email, name, account_type, user_id, subscribed)
  SELECT u.email, p.full_name, COALESCE(p.account_type, 'jobseeker'), u.id, true
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  WHERE u.email IS NOT NULL
    AND u.email != ''
    AND NOT EXISTS (
      SELECT 1 FROM public.email_subscribers es WHERE es.email = u.email
    )
  ON CONFLICT (email) DO UPDATE
    SET name = EXCLUDED.name,
        user_id = EXCLUDED.user_id,
        account_type = EXCLUDED.account_type;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  RETURN inserted_count;
END;
$$;

-- 6. Seed default templates
INSERT INTO public.email_templates (name, description, body_html, category) VALUES
(
  'Weekly Newsletter',
  'A clean newsletter template with header, featured jobs section, and footer',
  '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 0;"><tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,sans-serif;"><tr><td style="padding:32px 40px;text-align:center;border-bottom:1px solid #eee;"><h1 style="margin:0;font-size:24px;color:#006A4E;">Weekly Job Circulars</h1><p style="margin:8px 0 0;color:#888;font-size:14px;">Your weekly roundup of the latest opportunities</p></td></tr><tr><td style="padding:32px 40px;"><h2 style="font-size:18px;color:#333;">Featured Jobs This Week</h2><p style="color:#555;font-size:14px;line-height:1.6;">We have handpicked the best job circulars for you this week. Apply before deadlines close!</p><table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;"><tr><td style="background:#f9f9f9;border-radius:12px;padding:20px;margin-bottom:12px;"><h3 style="margin:0 0 8px;font-size:16px;color:#006A4E;">Job Title Here</h3><p style="margin:0;color:#666;font-size:13px;">Organization Name · Location · Deadline</p></td></tr><tr><td style="background:#f9f9f9;border-radius:12px;padding:20px;margin-bottom:12px;"><h3 style="margin:0 0 8px;font-size:16px;color:#006A4E;">Another Job Title</h3><p style="margin:0;color:#666;font-size:13px;">Organization Name · Location · Deadline</p></td></tr></table><div style="text-align:center;margin-top:28px;"><a href="#" style="display:inline-block;background:#006A4E;color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-size:14px;font-weight:bold;">Browse All Jobs</a></div></td></tr><tr><td style="padding:24px 40px;background:#f9f9f9;text-align:center;border-top:1px solid #eee;"><p style="margin:0;color:#999;font-size:12px;">You are receiving this email because you subscribed to recruitment.bd<br/>Update your preferences or <a href="{{unsubscribe_url}}" style="color:#006A4E;">unsubscribe</a></p></td></tr></table></td></tr></table>',
  'newsletter'
) ON CONFLICT DO NOTHING;

INSERT INTO public.email_templates (name, description, body_html, category) VALUES
(
  'Promotional Offer',
  'A bold promotional template for employer outreach and special offers',
  '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 0;"><tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,sans-serif;"><tr><td style="background:#006A4E;padding:40px;text-align:center;"><h1 style="margin:0;font-size:28px;color:#fff;">Special Offer Just for You</h1><p style="margin:8px 0 0;color:#c8e6c9;font-size:15px;">Promote your jobs to thousands of candidates</p></td></tr><tr><td style="padding:32px 40px;"><p style="color:#555;font-size:14px;line-height:1.6;">As a valued employer, we are excited to offer you an exclusive promotion on job posting packages.</p><div style="background:#fff3cd;border-radius:12px;padding:20px;margin:20px 0;text-align:center;"><p style="margin:0;font-size:32px;font-weight:bold;color:#006A4E;">50% OFF</p><p style="margin:4px 0 0;color:#888;font-size:13px;">Premium job posting packages</p></div><p style="color:#555;font-size:14px;line-height:1.6;">This offer is valid for a limited time. Do not miss out on reaching the best talent in Bangladesh.</p><div style="text-align:center;margin-top:28px;"><a href="#" style="display:inline-block;background:#F42A41;color:#fff;text-decoration:none;padding:14px 40px;border-radius:10px;font-size:15px;font-weight:bold;">Claim Your Offer</a></div></td></tr><tr><td style="padding:24px 40px;background:#f9f9f9;text-align:center;border-top:1px solid #eee;"><p style="margin:0;color:#999;font-size:12px;">You are receiving this email because you are registered with recruitment.bd<br/><a href="{{unsubscribe_url}}" style="color:#006A4E;">unsubscribe</a></p></td></tr></table></td></tr></table>',
  'promotion'
) ON CONFLICT DO NOTHING;

INSERT INTO public.email_templates (name, description, body_html, category) VALUES
(
  'Job Announcement',
  'A clean announcement template for new job postings',
  '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 0;"><tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,sans-serif;"><tr><td style="padding:32px 40px;border-bottom:3px solid #006A4E;"><h1 style="margin:0;font-size:22px;color:#333;">New Job Circular Published</h1></td></tr><tr><td style="padding:32px 40px;"><p style="color:#555;font-size:14px;line-height:1.6;">A new job circular has just been published on recruitment.bd. Check out the details below and apply today!</p><table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border:1px solid #eee;border-radius:12px;"><tr><td style="padding:20px;"><h3 style="margin:0 0 8px;font-size:17px;color:#006A4E;">Position Title</h3><p style="margin:0 0 4px;color:#666;font-size:13px;"><strong>Organization:</strong> Org Name</p><p style="margin:0 0 4px;color:#666;font-size:13px;"><strong>Location:</strong> Dhaka, Bangladesh</p><p style="margin:0;color:#666;font-size:13px;"><strong>Deadline:</strong> 31 Dec 2026</p></td></tr></table><div style="text-align:center;margin-top:28px;"><a href="#" style="display:inline-block;background:#006A4E;color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-size:14px;font-weight:bold;">View Full Circular</a></div></td></tr><tr><td style="padding:24px 40px;background:#f9f9f9;text-align:center;border-top:1px solid #eee;"><p style="margin:0;color:#999;font-size:12px;">recruitment.bd · <a href="{{unsubscribe_url}}" style="color:#006A4E;">unsubscribe</a></p></td></tr></table></td></tr></table>',
  'announcement'
) ON CONFLICT DO NOTHING;

-- 7. Run sync to populate all existing job seekers as subscribers
SELECT public.sync_jobseeker_subscribers();