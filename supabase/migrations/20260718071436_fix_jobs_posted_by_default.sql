/*
# Fix jobs.posted_by default

Sets DEFAULT auth.uid() on the posted_by column so employer inserts succeed
even when the RLS WITH CHECK (auth.uid() = posted_by) is enforced and the
client might not explicitly include posted_by.
*/

ALTER TABLE jobs ALTER COLUMN posted_by SET DEFAULT auth.uid();
