/*
# Fix jobs.org_type check constraint to match employer profile values

## Problem
The employer profile form saves org_type as one of:
  Private, Public, Government, NGO, Multinational
But the jobs table check constraint only allowed:
  govt, bank, ngo, private
So any company whose type was "Government", "Public", or "Multinational"
caused job inserts to fail with: "violates check constraint jobs_org_type_check"

## Fix
Expand the check constraint to accept all values used by the profile form
PLUS the legacy lowercase values (govt, bank) so existing data stays valid.
*/

ALTER TABLE jobs DROP CONSTRAINT IF EXISTS jobs_org_type_check;

ALTER TABLE jobs ADD CONSTRAINT jobs_org_type_check
CHECK (org_type = ANY (ARRAY[
  'govt'::text,
  'bank'::text,
  'ngo'::text,
  'private'::text,
  'Private'::text,
  'Public'::text,
  'Government'::text,
  'NGO'::text,
  'Multinational'::text
]));
