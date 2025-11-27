-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Create onboarding_data table
CREATE TABLE public.onboarding_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  community_college TEXT NOT NULL,
  target_university TEXT NOT NULL,
  major TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id)
);

ALTER TABLE public.onboarding_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own onboarding data"
  ON public.onboarding_data FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own onboarding data"
  ON public.onboarding_data FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own onboarding data"
  ON public.onboarding_data FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create courses table
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  major TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view courses"
  ON public.courses FOR SELECT
  TO authenticated
  USING (true);

-- Create user_courses table for tracking progress
CREATE TABLE public.user_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_name TEXT NOT NULL,
  course_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'Enrolled', 'Completed')),
  grade TEXT CHECK (grade IN ('A', 'B', 'C', 'D', 'F', NULL)),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own courses"
  ON public.user_courses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own courses"
  ON public.user_courses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses"
  ON public.user_courses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses"
  ON public.user_courses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profiles table
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Trigger for user_courses table
CREATE TRIGGER update_user_courses_updated_at
  BEFORE UPDATE ON public.user_courses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- Insert default courses for Computer Science
INSERT INTO public.courses (name, code, description, major) VALUES
  ('Calculus I', 'MATH 181', 'Single variable calculus', 'Computer Science'),
  ('Calculus II', 'MATH 182', 'Integral calculus', 'Computer Science'),
  ('Introduction to Computer Science', 'CS 101', 'Programming fundamentals', 'Computer Science'),
  ('Data Structures', 'CS 102', 'Advanced data structures', 'Computer Science'),
  ('Discrete Mathematics', 'MATH 215', 'Logic and proofs', 'Computer Science'),
  ('Computer Architecture', 'CS 201', 'Hardware and assembly', 'Computer Science');

-- Insert default courses for Nursing
INSERT INTO public.courses (name, code, description, major) VALUES
  ('Anatomy & Physiology I', 'BIO 231', 'Human body systems', 'Nursing'),
  ('Anatomy & Physiology II', 'BIO 232', 'Advanced physiology', 'Nursing'),
  ('Microbiology', 'BIO 250', 'Microorganisms and disease', 'Nursing'),
  ('General Chemistry', 'CHEM 101', 'Basic chemistry principles', 'Nursing'),
  ('Introduction to Nursing', 'NURS 100', 'Nursing fundamentals', 'Nursing'),
  ('Psychology', 'PSY 101', 'Introduction to psychology', 'Nursing');

-- Insert default courses for Business
INSERT INTO public.courses (name, code, description, major) VALUES
  ('Principles of Accounting I', 'ACCT 201', 'Financial accounting', 'Business'),
  ('Principles of Accounting II', 'ACCT 202', 'Managerial accounting', 'Business'),
  ('Microeconomics', 'ECON 201', 'Market economics', 'Business'),
  ('Macroeconomics', 'ECON 202', 'National economics', 'Business'),
  ('Business Statistics', 'STAT 250', 'Statistical analysis', 'Business'),
  ('Principles of Management', 'MGMT 301', 'Management fundamentals', 'Business');

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();