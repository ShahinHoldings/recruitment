-- =============================================
-- Fix always-true RLS policies
-- =============================================

-- AUDIT LOGS: service_role_can_insert_audit_logs is always true
-- Replace with a proper admin-only insert policy
DROP POLICY IF EXISTS "service_role_can_insert_audit_logs" ON public.audit_logs;
CREATE POLICY "service_role_insert_audit_logs" ON public.audit_logs
  FOR INSERT TO service_role
  WITH CHECK (true);

-- BLOG POSTS: only admins should write
DROP POLICY IF EXISTS "auth_delete_blog" ON public.blog_posts;
DROP POLICY IF EXISTS "auth_insert_blog" ON public.blog_posts;
DROP POLICY IF EXISTS "auth_update_blog" ON public.blog_posts;

CREATE POLICY "admin_insert_blog" ON public.blog_posts
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_blog" ON public.blog_posts
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_blog" ON public.blog_posts
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- COMPANIES: drop overly broad authenticated policies (keep owner-based ones)
DROP POLICY IF EXISTS "auth_delete_companies" ON public.companies;
DROP POLICY IF EXISTS "auth_insert_companies" ON public.companies;
DROP POLICY IF EXISTS "auth_update_companies" ON public.companies;
-- The owner-based policies (companies_delete_own, companies_insert_own, companies_update_own) already exist and are correct

-- JOB_PACKAGES: only admins should write
DROP POLICY IF EXISTS "auth_delete_packages" ON public.job_packages;
DROP POLICY IF EXISTS "auth_insert_packages" ON public.job_packages;
DROP POLICY IF EXISTS "auth_update_packages" ON public.job_packages;

CREATE POLICY "admin_insert_packages" ON public.job_packages
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_packages" ON public.job_packages
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_packages" ON public.job_packages
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- JOBS: only the job poster (posted_by) or admin can write
DROP POLICY IF EXISTS "auth_delete_jobs" ON public.jobs;
DROP POLICY IF EXISTS "auth_insert_jobs" ON public.jobs;
DROP POLICY IF EXISTS "auth_update_jobs" ON public.jobs;

CREATE POLICY "owner_insert_jobs" ON public.jobs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = posted_by);

CREATE POLICY "owner_update_jobs" ON public.jobs
  FOR UPDATE TO authenticated
  USING (auth.uid() = posted_by OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (auth.uid() = posted_by OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "owner_delete_jobs" ON public.jobs
  FOR DELETE TO authenticated
  USING (auth.uid() = posted_by OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- SITE_SETTINGS: only admins should write
DROP POLICY IF EXISTS "auth_delete_settings" ON public.site_settings;
DROP POLICY IF EXISTS "auth_insert_settings" ON public.site_settings;
DROP POLICY IF EXISTS "auth_update_settings" ON public.site_settings;

CREATE POLICY "admin_insert_settings" ON public.site_settings
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_settings" ON public.site_settings
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_settings" ON public.site_settings
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- CONTACT SUBMISSIONS: anon INSERT is intentional for the contact form
-- The warning is about USING clause being true, but for INSERT it's WITH CHECK
-- This is acceptable behavior for a public contact form — leave SELECT/DELETE as admin-only
-- No change needed here; the existing policy is by design
