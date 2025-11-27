-- Add semester column to user_courses table
ALTER TABLE public.user_courses 
ADD COLUMN semester TEXT DEFAULT 'Unscheduled';

-- Update existing courses to have a default value if needed
UPDATE public.user_courses 
SET semester = 'Unscheduled' 
WHERE semester IS NULL;
