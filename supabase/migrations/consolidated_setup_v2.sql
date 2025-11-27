-- COMPLETE SETUP SCRIPT (Safe to run multiple times)

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 2. Onboarding Data Table
CREATE TABLE IF NOT EXISTS public.onboarding_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  community_college TEXT NOT NULL,
  target_university TEXT NOT NULL,
  major TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  required_credits NUMERIC DEFAULT 60, -- Added column
  UNIQUE(user_id)
);
ALTER TABLE public.onboarding_data ENABLE ROW LEVEL SECURITY;

-- Ensure column exists (if table was created before)
ALTER TABLE public.onboarding_data ADD COLUMN IF NOT EXISTS required_credits NUMERIC DEFAULT 60;

-- Onboarding Policies
DROP POLICY IF EXISTS "Users can view own onboarding data" ON public.onboarding_data;
CREATE POLICY "Users can view own onboarding data" ON public.onboarding_data FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own onboarding data" ON public.onboarding_data;
CREATE POLICY "Users can insert own onboarding data" ON public.onboarding_data FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own onboarding data" ON public.onboarding_data;
CREATE POLICY "Users can update own onboarding data" ON public.onboarding_data FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- 3. Courses Table (Catalog)
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  major TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- Courses Policies
DROP POLICY IF EXISTS "Anyone can view courses" ON public.courses;
CREATE POLICY "Anyone can view courses" ON public.courses FOR SELECT TO authenticated USING (true);

-- 4. User Courses Table
CREATE TABLE IF NOT EXISTS public.user_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_name TEXT NOT NULL,
  course_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'Enrolled', 'Completed')),
  grade TEXT CHECK (grade IN ('A', 'B', 'C', 'D', 'F', NULL)),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  semester TEXT DEFAULT 'Unscheduled', -- Added column
  credits NUMERIC DEFAULT 3 -- Added column
);
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;

-- Ensure columns exist
ALTER TABLE public.user_courses ADD COLUMN IF NOT EXISTS semester TEXT DEFAULT 'Unscheduled';
ALTER TABLE public.user_courses ADD COLUMN IF NOT EXISTS credits NUMERIC DEFAULT 3;

-- User Courses Policies
DROP POLICY IF EXISTS "Users can view own courses" ON public.user_courses;
CREATE POLICY "Users can view own courses" ON public.user_courses FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own courses" ON public.user_courses;
CREATE POLICY "Users can insert own courses" ON public.user_courses FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own courses" ON public.user_courses;
CREATE POLICY "Users can update own courses" ON public.user_courses FOR UPDATE TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own courses" ON public.user_courses;
CREATE POLICY "Users can delete own courses" ON public.user_courses FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 5. Triggers for Updated At
CREATE OR REPLACE FUNCTION public.update_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

DROP TRIGGER IF EXISTS update_user_courses_updated_at ON public.user_courses;
CREATE TRIGGER update_user_courses_updated_at BEFORE UPDATE ON public.user_courses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- 6. Trigger for New User Profile
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING; -- Prevent error if profile exists
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Insert Default Courses (Safe Insert)
INSERT INTO public.courses (name, code, description, major) VALUES
  -- Nursing
  ('Anatomy & Physiology I', 'BIO 231', 'Human body systems', 'Nursing'),
  ('Anatomy & Physiology II', 'BIO 232', 'Advanced physiology', 'Nursing'),
  ('Microbiology', 'BIO 250', 'Microorganisms and disease', 'Nursing'),
  ('General Chemistry', 'CHEM 101', 'Basic chemistry principles', 'Nursing'),
  ('Introduction to Nursing', 'NURS 100', 'Nursing fundamentals', 'Nursing'),
  ('Psychology', 'PSY 101', 'Introduction to psychology', 'Nursing'),
  
  -- Business
  ('Principles of Accounting I', 'ACCT 201', 'Financial accounting', 'Business'),
  ('Principles of Accounting II', 'ACCT 202', 'Managerial accounting', 'Business'),
  ('Microeconomics', 'ECON 201', 'Market economics', 'Business'),
  ('Macroeconomics', 'ECON 202', 'National economics', 'Business'),
  ('Business Statistics', 'STAT 250', 'Statistical analysis', 'Business'),
  ('Principles of Management', 'MGMT 301', 'Management fundamentals', 'Business'),

  -- Computer Science (Updated)
  ('Introduction to College Writing', 'ENGL 101', 'English Foundation', 'Computer Science'),
  ('Calculus I', 'MATH 181', 'Mathematics Foundation', 'Computer Science'),
  ('Introduction to Programming', 'CMSC 140', 'Core Requirement', 'Computer Science'),
  ('Arts Distribution', 'ARTD', 'General Education Requirement', 'Computer Science'),
  ('Behavioral & Social Sciences Distribution', 'BSSD', 'General Education Requirement', 'Computer Science'),
  ('English Foundation', 'ENGF', 'General Education Requirement', 'Computer Science'),
  ('Computer Science I', 'CMSC 203', 'Core Requirement', 'Computer Science'),
  ('Calculus II', 'MATH 182', 'Core Requirement', 'Computer Science'),
  ('Art/Humanities or Health', 'ARTD/HUMD/HLTH', 'General Education Requirement', 'Computer Science'),
  ('Computer Science II', 'CMSC 204', 'Core Requirement', 'Computer Science'),
  ('Humanities Distribution', 'HUMD', 'General Education Requirement', 'Computer Science'),
  ('Natural Sciences Distribution with Lab', 'NSLD', 'General Education Requirement', 'Computer Science'),
  ('Program Elective', 'ELECTIVE 1', 'Program Requirement', 'Computer Science'),
  ('Foundations of Human Communication', 'COMM 108', 'General Education Requirement', 'Computer Science'),
  ('Introduction to Discrete Structures', 'CMSC 207', 'Core Requirement', 'Computer Science'),
  ('Behavioral & Social Sciences Distribution', 'BSSD 2', 'General Education Requirement', 'Computer Science'),
  ('Natural Sciences Distribution', 'NSND', 'General Education Requirement', 'Computer Science'),
  ('Program Elective', 'ELECTIVE 2', 'Program Requirement', 'Computer Science')
ON CONFLICT DO NOTHING; -- Prevent duplicate inserts
