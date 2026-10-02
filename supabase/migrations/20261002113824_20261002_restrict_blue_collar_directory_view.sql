/*
# Restrict blue-collar employer directory permissions

1. Access change
- The `blue_collar_profiles_for_employers` view is intended only for reading worker profiles.
- Authenticated users retain SELECT access so employer accounts can browse workers.
- INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, and TRIGGER access are removed from authenticated users.

2. Security notes
- The view itself still limits rows to visible blue-collar profiles and employer viewers.
- The view exposes only practical recruitment fields, not sensitive identity fields.
- Anonymous users remain blocked from the view.
*/

REVOKE ALL ON public.blue_collar_profiles_for_employers FROM anon, authenticated;
GRANT SELECT ON public.blue_collar_profiles_for_employers TO authenticated;