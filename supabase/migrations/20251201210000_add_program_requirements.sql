-- Add program_requirements column to onboarding_data table
ALTER TABLE onboarding_data 
ADD COLUMN IF NOT EXISTS program_requirements JSONB DEFAULT '{"gen_ed": 40, "major": 60, "elective": 20}'::jsonb;
