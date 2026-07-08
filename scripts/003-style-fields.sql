-- Align users table with AI style-profile fields used by the app
ALTER TABLE users ADD COLUMN IF NOT EXISTS recommended_colors TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS style_keywords TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS fit_advice TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarded BOOLEAN NOT NULL DEFAULT false;
