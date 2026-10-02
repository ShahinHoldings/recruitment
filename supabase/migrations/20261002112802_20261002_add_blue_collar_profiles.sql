/*
# Add blue-collar profile support

1. New profile fields
- `blue_collar_profile` marks a job seeker who uses the lightweight profile flow.
- `blue_collar_categories` stores selected work areas such as security, cleaning, plumbing, electrical, driving, machine operation, and factory work.
- `blue_collar_skills` stores the worker's practical skills.
- `blue_collar_experience_years` stores total experience in years.
- `blue_collar_experience_summary` stores a short description of experience.
- `blue_collar_previous_company` stores the most recent or relevant employer.
- `blue_collar_preferred_location` stores preferred work locations.
- `blue_collar_availability` stores availability such as immediate or notice period.
- `blue_collar_visibility` controls whether the profile is hidden or available to employers.

2. Security
- Existing owner-scoped profile policies continue to protect direct profile access.
- Adds `blue_collar_profiles_for_employers`, a restricted view exposing only practical recruitment information.
- The view is available only to authenticated users whose own profile is an employer account.
- Sensitive identity fields such as NID, religion, date of birth, and family details are not exposed through the employer directory.
- Anonymous users cannot query the employer directory.

3. Indexes and validation
- Adds an index for visible blue-collar profiles.
- Restricts experience years to a reasonable range and visibility to known values.
*/

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS blue_collar_profile boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS blue_collar_categories text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS blue_collar_skills text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS blue_collar_experience_years integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS blue_collar_experience_summary text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS blue_collar_previous_company text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS blue_collar_preferred_location text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS blue_collar_availability text NOT NULL DEFAULT 'Open to work',
  ADD COLUMN IF NOT EXISTS blue_collar_visibility text NOT NULL DEFAULT 'hidden';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_blue_collar_experience_years_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_blue_collar_experience_years_check
      CHECK (blue_collar_experience_years BETWEEN 0 AND 60);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_blue_collar_visibility_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_blue_collar_visibility_check
      CHECK (blue_collar_visibility IN ('hidden', 'employers_only', 'public'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_blue_collar_visible
  ON public.profiles (blue_collar_profile, blue_collar_visibility)
  WHERE blue_collar_profile = true AND blue_collar_visibility IN ('employers_only', 'public');

DROP VIEW IF EXISTS public.blue_collar_profiles_for_employers;
CREATE VIEW public.blue_collar_profiles_for_employers AS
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

REVOKE ALL ON public.blue_collar_profiles_for_employers FROM anon;
GRANT SELECT ON public.blue_collar_profiles_for_employers TO authenticated;