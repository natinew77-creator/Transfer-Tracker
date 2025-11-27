-- Add required_credits column to onboarding_data table
ALTER TABLE public.onboarding_data 
ADD COLUMN required_credits NUMERIC DEFAULT 60;

-- Update existing records to have a default value of 60
UPDATE public.onboarding_data 
SET required_credits = 60 
WHERE required_credits IS NULL;
