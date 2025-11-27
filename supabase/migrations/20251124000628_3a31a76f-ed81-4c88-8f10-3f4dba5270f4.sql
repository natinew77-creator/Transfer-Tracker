-- Add explicit policy to deny anonymous access to profiles table
CREATE POLICY "Deny anonymous access to profiles" 
ON public.profiles 
FOR SELECT 
TO anon 
USING (false);

-- Add explicit policy to deny anonymous access to onboarding_data table
CREATE POLICY "Deny anonymous access to onboarding_data" 
ON public.onboarding_data 
FOR SELECT 
TO anon 
USING (false);