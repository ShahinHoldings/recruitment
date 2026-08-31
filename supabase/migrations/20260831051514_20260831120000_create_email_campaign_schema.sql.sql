/*
# Email Campaign & Newsletter System

## Purpose
Creates the database schema for sending newsletters to job seekers and promotional emails to employers from the admin panel.

## New Tables

### 1. email_subscribers
Stores subscriber email addresses. Each row represents one person who can receive emails.
- `id` (uuid, primary key)
- `email` (text, unique, not null) — the subscriber's email address
- `name` (text, nullable) — optional display name
- `account_type` (text, default 'jobseeker') — 'jobseeker' or 'employer', used to segment audiences
- `user_id` (uuid, nullable, references auth.users) — links to a registered user if applicable
- `subscribed` (boolean, default true) — allows unsubscribe without deleting the row
- `created_at` (timestamptz, default now())

### 2. email_campaigns
Stores each email campaign created by an admin.
- `id` (uuid, primary key)
- `subject` (text, not null) — email subject line
- `body_html` (text, not null) — the email content as HTML
- `audience` (text, default 'all') — 'all', 'jobseeker', or 'employer'
- `status` (text, default 'draft') — 'draft', 'sending', 'sent', or 'failed'
- `recipient_count` (integer, default 0) — how many emails were sent
- `sent_count` (integer, default 0) — how many were successfully delivered
- `failed_count` (integer, default 0) — how many failed
- `created_by` (uuid, nullable, references auth.users) — admin who created the campaign
- `created_at` (timestamptz, default now())
- `sent_at` (timestamptz, nullable) — when the campaign was sent

### 3. email_logs
Individual delivery log for each email sent within a campaign.
- `id` (uuid, primary key)
- `campaign_id` (uuid, references email_campaigns, on delete cascade)
- `subscriber_email` (text, not null) — the email address the message was sent to
- `status` (text, default 'pending') — 'pending', 'sent', or 'failed'
- `error_message` (text, nullable) — error details if failed
- `sent_at` (timestamptz, nullable)

## Security
- RLS enabled on all three tables.
- email_subscribers: admin-only CRUD (authenticated users with admin_users entry).
- email_campaigns: admin-only CRUD.
- email_logs: admin-only CRUD.
- All policies use a SECURITY DEFINER helper function `is_admin()` to check the admin_users table, since the anon key cannot read admin_users directly.
*/

-- Helper function: returns true if the current auth user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- 1. email_subscribers
CREATE TABLE IF NOT EXISTS public.email_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  account_type text NOT NULL DEFAULT 'jobseeker' CHECK (account_type IN ('jobseeker', 'employer')),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  subscribed boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.email_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_select_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_select_email_subscribers" ON public.email_subscribers
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_insert_email_subscribers" ON public.email_subscribers
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_update_email_subscribers" ON public.email_subscribers
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_email_subscribers" ON public.email_subscribers;
CREATE POLICY "admin_delete_email_subscribers" ON public.email_subscribers
  FOR DELETE TO authenticated USING (public.is_admin());

-- 2. email_campaigns
CREATE TABLE IF NOT EXISTS public.email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  body_html text NOT NULL,
  audience text NOT NULL DEFAULT 'all' CHECK (audience IN ('all', 'jobseeker', 'employer')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sending', 'sent', 'failed')),
  recipient_count integer NOT NULL DEFAULT 0,
  sent_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_select_email_campaigns" ON public.email_campaigns;
CREATE POLICY "admin_select_email_campaigns" ON public.email_campaigns
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_email_campaigns" ON public.email_campaigns;
CREATE POLICY "admin_insert_email_campaigns" ON public.email_campaigns
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_email_campaigns" ON public.email_campaigns;
CREATE POLICY "admin_update_email_campaigns" ON public.email_campaigns
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_email_campaigns" ON public.email_campaigns;
CREATE POLICY "admin_delete_email_campaigns" ON public.email_campaigns
  FOR DELETE TO authenticated USING (public.is_admin());

-- 3. email_logs
CREATE TABLE IF NOT EXISTS public.email_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
  subscriber_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_message text,
  sent_at timestamptz
);

ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_select_email_logs" ON public.email_logs;
CREATE POLICY "admin_select_email_logs" ON public.email_logs
  FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_email_logs" ON public.email_logs;
CREATE POLICY "admin_insert_email_logs" ON public.email_logs
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_email_logs" ON public.email_logs;
CREATE POLICY "admin_update_email_logs" ON public.email_logs
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_email_logs" ON public.email_logs;
CREATE POLICY "admin_delete_email_logs" ON public.email_logs
  FOR DELETE TO authenticated USING (public.is_admin());

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_email_subscribers_account_type ON public.email_subscribers(account_type);
CREATE INDEX IF NOT EXISTS idx_email_subscribers_subscribed ON public.email_subscribers(subscribed);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON public.email_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_email_logs_campaign_id ON public.email_logs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.email_logs(status);

-- Seed: auto-populate subscribers from existing auth.users (those with emails)
-- This is a one-time seed; new subscribers are added via the admin panel or signup flow
INSERT INTO public.email_subscribers (email, name, account_type, user_id)
SELECT u.email, p.full_name, COALESCE(p.account_type, 'jobseeker'), u.id
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email IS NOT NULL
  AND u.email != ''
  AND NOT EXISTS (
    SELECT 1 FROM public.email_subscribers es WHERE es.email = u.email
  )
ON CONFLICT (email) DO NOTHING;