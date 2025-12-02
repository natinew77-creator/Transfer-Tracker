-- Add category column to user_courses table
ALTER TABLE user_courses 
ADD COLUMN IF NOT EXISTS category TEXT CHECK (category IN ('Gen Ed', 'Major', 'Elective'));

-- Update existing records to have a default category if needed (optional)
-- UPDATE user_courses SET category = 'Elective' WHERE category IS NULL;
