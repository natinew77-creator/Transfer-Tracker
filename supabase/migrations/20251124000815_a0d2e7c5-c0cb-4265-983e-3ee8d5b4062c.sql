-- Drop the restrictive policy and create proper permissive policies
DROP POLICY IF EXISTS "Deny anonymous access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Deny anonymous access to onboarding_data" ON public.onboarding_data;

-- Create permissive policies that only allow authenticated users to view their own data
-- These will properly block anonymous access since they don't match anon role
-- The existing "Users can view own profile" policy already handles authenticated users correctly