/*
# Fix database security issues from audit

1. View security
- Recreate `blue_collar_profiles_for_employers` with `security_invoker = true` so it
  enforces the querying user's RLS instead of the view owner's privileges.
- The view's WHERE clause already checks that the viewer is an employer, so the
  employer-scoped filter still works under security_invoker because users can SELECT
  their own profile row via the existing `select_own_profile` policy.

2. Function search_path
- Set `search_path` on `increment_blog_view_count` to `public` to prevent
  search_path manipulation.

3. Revoke EXECUTE on trigger/internal functions
- `handle_new_user`, `notify_employer_on_application`, `notify_seeker_on_status_change`,
  and `rls_auto_enable` are trigger/event-trigger functions not meant to be called via RPC.
- Revoke EXECUTE from `anon` and `authenticated` on all four.
- `sync_jobseeker_subscribers` is an admin utility; revoke from `anon` and `authenticated`.
- `is_admin` is needed by RLS policies (which run as the caller), not via RPC from anon.
  Revoke EXECUTE from `anon` only; keep `authenticated` so policies and client code can use it.

4. Users table policies
- The `users` table had RLS enabled with zero policies, making it inaccessible through
  the Data API. Add a SELECT policy for users to read their own row.
- INSERT and UPDATE remain blocked from direct API access; the `handle_new_user` trigger
  (SECURITY DEFINER) handles inserts, and admin updates go through service_role.
*/

-- 1. Recreate the blue-collar view with security_invoker
DROP VIEW IF EXISTS public.blue_collar_profiles_for_employers;

CREATE VIEW public.blue_collar_profiles_for_employers
WITH (security_invoker = true) AS
SELECT
  p.id,
  p.full_name,
  p.phone,
  p.district,
  p.current_address,
  p.profile_photo_url,
  p.blue_collar_categories,
  p.blue_collar_skills,
  p.blue_collar_experience_years,
  p.blue_collar_experience_summary,
  p.blue_collar_previous_company,
  p.blue_collar_preferred_location,
  p.blue_collar_availability,
  p.blue_collar_visibility,
  p.updated_at
FROM public.profiles AS p
WHERE p.blue_collar_profile = true
  AND p.blue_collar_visibility IN ('employers_only', 'public')
  AND EXISTS (
    SELECT 1
    FROM public.profiles AS viewer
    WHERE viewer.id = auth.uid()
      AND viewer.account_type = 'employer'
  );

REVOKE ALL ON public.blue_collar_profiles_for_employers FROM anon, authenticated;
GRANT SELECT ON public.blue_collar_profiles_for_employers TO authenticated;

-- 2. Fix increment_blog_view_count search_path
CREATE OR REPLACE FUNCTION public.increment_blog_view_count(post_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE blog_posts
  SET view_count = view_count + 1
  WHERE id = post_id AND status = 'published';
END;
$function$;

-- 3. Revoke EXECUTE on trigger/internal functions from anon and authenticated
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_employer_on_application() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_seeker_on_status_change() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_jobseeker_subscribers() FROM anon, authenticated;

-- Revoke is_admin from anon only (authenticated needs it for RLS policies)
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;

-- 4. Add SELECT policy on users table for self
DROP POLICY IF EXISTS "select_own_user" ON public.users;
CREATE POLICY "select_own_user"
ON public.users FOR SELECT
TO authenticated
USING (auth.uid() = id);
