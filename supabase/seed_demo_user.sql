

DO $$
DECLARE
    demo_user_id uuid;
BEGIN
    -- 1. Get the User ID for recruiter@demo.com
    SELECT id INTO demo_user_id FROM auth.users WHERE email = 'recruiter@demo.com';

    -- If user doesn't exist, raise notice (User must create it first via Auth UI or Sign Up)
    IF demo_user_id IS NULL THEN
        RAISE NOTICE 'User recruiter@demo.com not found. Please create this user in Authentication first.';
        RETURN;
    END IF;

    -- 2. Clear existing data for this user to avoid duplicates if run multiple times
    DELETE FROM public.user_courses WHERE user_id = demo_user_id;
    DELETE FROM public.tasks WHERE user_id = demo_user_id;
    DELETE FROM public.onboarding_data WHERE user_id = demo_user_id;

    -- 3. Insert Onboarding Data
    INSERT INTO public.onboarding_data (user_id, state, community_college, target_university, major, completed, required_credits, program_requirements)
    VALUES (
        demo_user_id,
        'California',
        'Santa Monica College',
        'UCLA',
        'Computer Science',
        true,
        60,
        '{"gen_ed": 30, "major": 25, "elective": 5}'::jsonb
    );

    -- 4. Insert Sample Courses
    INSERT INTO public.user_courses (user_id, course_name, course_code, status, grade, semester, credits)
    VALUES
        (demo_user_id, 'Calculus I', 'MATH 1', 'Completed', 'A', 'Fall 2023', 5),
        (demo_user_id, 'English Composition', 'ENGL 1', 'Completed', 'A', 'Fall 2023', 3),
        (demo_user_id, 'Intro to CS', 'CS 10', 'Completed', 'A', 'Fall 2023', 4),
        (demo_user_id, 'Calculus II', 'MATH 2', 'Completed', 'B', 'Spring 2024', 5),
        (demo_user_id, 'Data Structures', 'CS 20', 'Completed', 'A', 'Spring 2024', 4),
        (demo_user_id, 'Physics I', 'PHYS 1', 'Enrolled', null, 'Fall 2024', 5),
        (demo_user_id, 'Linear Algebra', 'MATH 3', 'Enrolled', null, 'Fall 2024', 3),
        (demo_user_id, 'Critical Thinking', 'ENGL 2', 'Not Started', null, 'Spring 2025', 3),
        (demo_user_id, 'Physics II', 'PHYS 2', 'Not Started', null, 'Spring 2025', 5);

    -- 5. Insert Sample Tasks
    INSERT INTO public.tasks (user_id, title, description, due_date, status, category)
    VALUES
        (demo_user_id, 'Submit UCLA Application', 'Complete UC application before deadline.', '2024-11-30', 'Pending', 'Application'),
        (demo_user_id, 'Request Transcripts', 'Order official transcripts from SMC.', '2024-10-15', 'Completed', 'Documentation'),
        (demo_user_id, 'Physics Midterm', 'Study chapters 1-5.', '2024-10-20', 'Pending', 'Exam');

    RAISE NOTICE 'Demo data seeded successfully for recruiter@demo.com';
END $$;
