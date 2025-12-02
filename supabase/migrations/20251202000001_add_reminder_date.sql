-- Add reminder_date column to tasks table
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS reminder_date timestamp with time zone;
fi