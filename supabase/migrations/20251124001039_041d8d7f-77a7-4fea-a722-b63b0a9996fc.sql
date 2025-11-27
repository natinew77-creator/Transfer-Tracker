-- Add explicit policy to restrict profiles access to authenticated users only
CREATE POLICY "Authenticated users only" 
ON public.profiles 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Add similar policy for onboarding_data to prevent anonymous access
CREATE POLICY "Authenticated users only for onboarding" 
ON public.onboarding_data 
FOR SELECT 
USING (auth.role() = 'authenticated');