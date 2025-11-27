-- Add credits column to user_courses table
ALTER TABLE public.user_courses 
ADD COLUMN credits NUMERIC DEFAULT 3;

-- Update existing courses to have a default value of 3
UPDATE public.user_courses 
SET credits = 3 
WHERE credits IS NULL;
