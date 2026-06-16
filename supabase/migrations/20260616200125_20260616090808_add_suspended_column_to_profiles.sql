ALTER TABLE profiles ADD COLUMN IF NOT EXISTS suspended BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_profiles_suspended ON profiles(suspended);
