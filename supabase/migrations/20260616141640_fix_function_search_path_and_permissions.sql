-- =============================================
-- Fix mutable search_path on all 3 functions
-- Add SET search_path = '' and use fully-qualified names
-- =============================================

-- set_updated_at: simple trigger, no security concerns, just fix search_path
CREATE OR REPLACE FUNCTION public.set_updated_at()
  RETURNS trigger
  LANGUAGE plpgsql
  SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- notify_employer_on_application: trigger function called internally
-- Fix search_path and keep SECURITY DEFINER (needed to write to notifications)
-- Revoke direct RPC execution from anon/authenticated — this is a trigger, not an RPC
CREATE OR REPLACE FUNCTION public.notify_employer_on_application()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = ''
AS $$
DECLARE
  v_employer_id UUID;
  v_job_title TEXT;
BEGIN
  SELECT posted_by, title_en INTO v_employer_id, v_job_title
  FROM public.jobs WHERE id = NEW.job_id;
  IF v_employer_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, message, link)
    VALUES (
      v_employer_id,
      'new_application',
      'New Application Received',
      'Someone applied to "' || COALESCE(v_job_title, 'your job') || '"',
      '/employer/jobs/' || NEW.job_id || '/applicants'
    );
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_employer_on_application() FROM anon, authenticated;

-- notify_seeker_on_status_change: trigger function called internally
-- Fix search_path and keep SECURITY DEFINER (needed to write to notifications)
CREATE OR REPLACE FUNCTION public.notify_seeker_on_status_change()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = ''
AS $$
DECLARE
  v_job_title TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT title_en INTO v_job_title FROM public.jobs WHERE id = NEW.job_id;
    INSERT INTO public.notifications (user_id, type, title, message, link)
    VALUES (
      NEW.user_id,
      'status_change',
      'Application Status Updated',
      'Your application for "' || COALESCE(v_job_title, 'a job') || '" is now ' || NEW.status,
      '/dashboard'
    );
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_seeker_on_status_change() FROM anon, authenticated;
