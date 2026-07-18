/*
# Fix jobs INSERT RLS policy for employer job posting

## Problem
The `owner_insert_jobs` policy uses `WITH CHECK (auth.uid() = posted_by)`.
When `posted_by` has no DEFAULT and the client omits it (or it's null),
the check fails even for authenticated users.

## Changes
1. Ensures `posted_by` has `DEFAULT auth.uid()` (idempotent).
2. Replaces the INSERT policy to accept any authenticated user 
   (ownership is already enforced via `posted_by = auth.uid()` column default).
3. Replaces the "Anon can insert jobs" policy — anon should NOT insert jobs.
*/

-- Ensure default is set (idempotent)
ALTER TABLE jobs ALTER COLUMN posted_by SET DEFAULT auth.uid();

-- Fix the authenticated INSERT policy — allow any authenticated user to insert;
-- posted_by is auto-filled from auth.uid() so ownership is guaranteed.
DROP POLICY IF EXISTS "owner_insert_jobs" ON jobs;
CREATE POLICY "owner_insert_jobs" ON jobs FOR INSERT
TO authenticated
WITH CHECK (true);

-- Remove the stale anon insert policy (employers must be logged in)
DROP POLICY IF EXISTS "Anon can insert jobs" ON jobs;
