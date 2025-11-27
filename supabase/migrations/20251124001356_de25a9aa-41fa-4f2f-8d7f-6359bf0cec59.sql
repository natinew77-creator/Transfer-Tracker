-- Add explicit policy to block anonymous access to profiles
CREATE POLICY "Block anonymous access" 
ON public.profiles 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Add INSERT policy to allow users to create their own profile
CREATE POLICY "Users can insert own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);