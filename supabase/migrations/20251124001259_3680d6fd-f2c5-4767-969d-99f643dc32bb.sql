-- Remove the overly permissive policies that allow any authenticated user to view all data
DROP POLICY IF EXISTS "Authenticated users only" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users only for onboarding" ON public.onboarding_data;

-- The existing policies "Users can view own profile" and "Users can view own onboarding data" 
-- already properly restrict access to own data only