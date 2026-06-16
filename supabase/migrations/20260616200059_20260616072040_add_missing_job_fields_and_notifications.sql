-- Add missing columns to jobs table
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS job_type TEXT DEFAULT 'full-time';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS workplace TEXT DEFAULT 'on-site';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS skills TEXT[] DEFAULT '{}';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'closed', 'expired'));
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_negotiable BOOLEAN DEFAULT false;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS apply_method TEXT DEFAULT 'internal';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS apply_url TEXT;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS apply_email TEXT;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS experience TEXT;

-- Update job_applications to support full status flow and interview scheduling
ALTER TABLE job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE job_applications ADD CONSTRAINT job_applications_status_check CHECK (status IN ('Applied', 'Reviewed', 'Shortlisted', 'Interview', 'Hired', 'Rejected'));
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS interview_date TIMESTAMPTZ;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS shortlisted_at TIMESTAMPTZ;

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast unread count
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(user_id, created_at DESC);

-- RLS on notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Function to auto-create notification on application
CREATE OR REPLACE FUNCTION notify_employer_on_application()
RETURNS TRIGGER AS $$
DECLARE
  employer_id UUID;
  job_title TEXT;
BEGIN
  SELECT posted_by, title_en INTO employer_id, job_title FROM jobs WHERE id = NEW.job_id;
  IF employer_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      employer_id,
      'new_application',
      'New Application Received',
      'Someone applied to "' || COALESCE(job_title, 'your job') || '"',
      '/employer/jobs/' || NEW.job_id || '/applicants'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_application_created ON job_applications;
CREATE TRIGGER on_application_created
  AFTER INSERT ON job_applications
  FOR EACH ROW EXECUTE FUNCTION notify_employer_on_application();

-- Function to notify seeker on status change
CREATE OR REPLACE FUNCTION notify_seeker_on_status_change()
RETURNS TRIGGER AS $$
DECLARE
  job_title TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT title_en INTO job_title FROM jobs WHERE id = NEW.job_id;
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      NEW.user_id,
      'status_change',
      'Application Status Updated',
      'Your application for "' || COALESCE(job_title, 'a job') || '" is now ' || NEW.status,
      '/dashboard'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_application_status_changed ON job_applications;
CREATE TRIGGER on_application_status_changed
  AFTER UPDATE ON job_applications
  FOR EACH ROW EXECUTE FUNCTION notify_seeker_on_status_change();
