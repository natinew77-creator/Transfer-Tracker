-- Add DELETE policy to allow users to remove their own onboarding data
CREATE POLICY "Users can delete own onboarding data" 
ON public.onboarding_data 
FOR DELETE 
USING (auth.uid() = user_id);