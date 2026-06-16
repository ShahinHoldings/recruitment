-- Enable RLS on tables that have it disabled

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.failed_login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_payments ENABLE ROW LEVEL SECURITY;

-- =============================================
-- announcements: admin-only write, public read active ones
-- =============================================
CREATE POLICY "anon_select_active_announcements" ON public.announcements
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "admin_insert_announcements" ON public.announcements
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_announcements" ON public.announcements
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_announcements" ON public.announcements
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- =============================================
-- moderation_queue: reporters can insert, admins can view/update
-- =============================================
CREATE POLICY "auth_insert_moderation_queue" ON public.moderation_queue
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "admin_select_moderation_queue" ON public.moderation_queue
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_moderation_queue" ON public.moderation_queue
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_moderation_queue" ON public.moderation_queue
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- =============================================
-- failed_login_attempts: service role only (no direct user access)
-- =============================================
CREATE POLICY "no_direct_user_access_failed_login" ON public.failed_login_attempts
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- =============================================
-- manual_payments: admin-only (employer can view their own)
-- =============================================
CREATE POLICY "employer_select_own_manual_payments" ON public.manual_payments
  FOR SELECT TO authenticated
  USING (auth.uid() = employer_id);

CREATE POLICY "admin_select_manual_payments" ON public.manual_payments
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_insert_manual_payments" ON public.manual_payments
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_update_manual_payments" ON public.manual_payments
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "admin_delete_manual_payments" ON public.manual_payments
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));
