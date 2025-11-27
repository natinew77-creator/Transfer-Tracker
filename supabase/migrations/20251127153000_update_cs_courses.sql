-- Remove existing Computer Science courses to avoid duplicates
DELETE FROM public.courses WHERE major = 'Computer Science';

-- Insert updated Computer Science courses based on the provided curriculum
INSERT INTO public.courses (name, code, description, major) VALUES
  -- First Semester
  ('Introduction to College Writing', 'ENGL 101', 'English Foundation', 'Computer Science'),
  ('Calculus I', 'MATH 181', 'Mathematics Foundation', 'Computer Science'),
  ('Introduction to Programming', 'CMSC 140', 'Core Requirement', 'Computer Science'),
  ('Arts Distribution', 'ARTD', 'General Education Requirement', 'Computer Science'),
  ('Behavioral & Social Sciences Distribution', 'BSSD', 'General Education Requirement', 'Computer Science'),

  -- Second Semester
  ('English Foundation', 'ENGF', 'General Education Requirement', 'Computer Science'),
  ('Computer Science I', 'CMSC 203', 'Core Requirement', 'Computer Science'),
  ('Calculus II', 'MATH 182', 'Core Requirement', 'Computer Science'),
  ('Art/Humanities or Health', 'ARTD/HUMD/HLTH', 'General Education Requirement', 'Computer Science'),

  -- Third Semester
  ('Computer Science II', 'CMSC 204', 'Core Requirement', 'Computer Science'),
  ('Humanities Distribution', 'HUMD', 'General Education Requirement', 'Computer Science'),
  ('Natural Sciences Distribution with Lab', 'NSLD', 'General Education Requirement', 'Computer Science'),
  ('Program Elective', 'ELECTIVE 1', 'Program Requirement', 'Computer Science'),

  -- Fourth Semester
  ('Foundations of Human Communication', 'COMM 108', 'General Education Requirement', 'Computer Science'),
  ('Introduction to Discrete Structures', 'CMSC 207', 'Core Requirement', 'Computer Science'),
  ('Behavioral & Social Sciences Distribution', 'BSSD 2', 'General Education Requirement', 'Computer Science'),
  ('Natural Sciences Distribution', 'NSND', 'General Education Requirement', 'Computer Science'),
  ('Program Elective', 'ELECTIVE 2', 'Program Requirement', 'Computer Science');
