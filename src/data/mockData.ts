const MAJORS = ['Computer Science', 'Business Administration', 'Psychology', 'Nursing', 'Engineering', 'Biology'];
const UNIVERSITIES = ['University of Maryland', 'UCLA', 'University of Texas', 'University of Michigan', 'Georgia Tech', 'Virginia Tech'];
const COMMUNITY_COLLEGES = ['Montgomery College', 'Northern Virginia CC', 'Santa Monica College', 'Austin CC', 'Valencia College'];

const COURSES_POOL = [
    { code: 'CMSC 101', name: 'Intro to Computer Science', credits: 4 },
    { code: 'MATH 181', name: 'Calculus I', credits: 4 },
    { code: 'ENGL 101', name: 'English Composition', credits: 3 },
    { code: 'PSYC 100', name: 'Intro to Psychology', credits: 3 },
    { code: 'COMM 101', name: 'Public Speaking', credits: 3 },
    { code: 'HIST 101', name: 'US History I', credits: 3 },
    { code: 'BIOL 101', name: 'General Biology', credits: 4 },
    { code: 'ART 101', name: 'Art Appreciation', credits: 3 },
    { code: 'ECON 201', name: 'Macroeconomics', credits: 3 },
    { code: 'CHEM 101', name: 'General Chemistry', credits: 4 },
    { code: 'SOC 101', name: 'Intro to Sociology', credits: 3 },
    { code: 'PHIL 101', name: 'Intro to Philosophy', credits: 3 },
    { code: 'CMSC 201', name: 'Object-Oriented Programming', credits: 4 },
    { code: 'MATH 182', name: 'Calculus II', credits: 4 },
    { code: 'PHYS 161', name: 'General Physics I', credits: 3 },
];

const TASKS_POOL = [
    { title: 'Submit Transfer Application', category: 'Application' },
    { title: 'Request Official Transcripts', category: 'Documentation' },
    { title: 'Schedule Advisor Meeting', category: 'Academic' },
    { title: 'Complete FAFSA', category: 'Financial Aid' },
    { title: 'Register for Classes', category: 'Academic' },
    { title: 'Study for Finals', category: 'Exam' },
    { title: 'Submit Immunization Records', category: 'Documentation' },
    { title: 'Apply for Scholarships', category: 'Financial Aid' },
    { title: 'Join Computer Science Club', category: 'Personal' },
    { title: 'Update Resume', category: 'General' },
];

const SEMESTERS = ['First Semester', 'Second Semester', 'Third Semester', 'Fourth Semester'];

export const generateMockProfile = () => {
    const major = MAJORS[Math.floor(Math.random() * MAJORS.length)];
    const university = UNIVERSITIES[Math.floor(Math.random() * UNIVERSITIES.length)];
    const cc = COMMUNITY_COLLEGES[Math.floor(Math.random() * COMMUNITY_COLLEGES.length)];

    const onboarding = {
        state: 'Demo State',
        community_college: cc,
        target_university: university,
        major: major,
        completed: true,
        required_credits: 60,
        program_requirements: {
            gen_ed: 30,
            major: 25,
            elective: 5
        }
    };

    // Generate 5-8 random courses
    const numCourses = Math.floor(Math.random() * 4) + 5;
    const shuffledCourses = [...COURSES_POOL].sort(() => 0.5 - Math.random());
    const selectedCourses = shuffledCourses.slice(0, numCourses);

    const courses = selectedCourses.map((course, index) => {
        const semester = SEMESTERS[Math.floor(Math.random() * SEMESTERS.length)];
        const isCompleted = Math.random() > 0.3;
        return {
            id: `mock-c-${index}`,
            course_name: course.name,
            course_code: course.code,
            status: isCompleted ? 'Completed' : 'Enrolled',
            grade: isCompleted ? ['A', 'B', 'C'][Math.floor(Math.random() * 3)] : null,
            semester: semester,
            credits: course.credits,
            category: 'General' // Simplified for demo
        };
    });

    // Generate 3-6 random tasks
    const numTasks = Math.floor(Math.random() * 4) + 3;
    const shuffledTasks = [...TASKS_POOL].sort(() => 0.5 - Math.random());
    const selectedTasks = shuffledTasks.slice(0, numTasks);

    const tasks = selectedTasks.map((task, index) => {
        const isCompleted = Math.random() > 0.5;
        const date = new Date();
        date.setDate(date.getDate() + Math.floor(Math.random() * 30));

        return {
            id: `mock-t-${index}`,
            title: task.title,
            description: `Demo task for ${task.category}`,
            due_date: date.toISOString().split('T')[0],
            status: isCompleted ? 'Completed' : 'Pending',
            category: task.category
        };
    });

    return { onboarding, courses, tasks };
};

// Keep these for initial state if needed, but we'll mostly use the generator
const initialData = generateMockProfile();
export const MOCK_ONBOARDING_DATA = initialData.onboarding;
export const MOCK_COURSES = initialData.courses;
export const MOCK_TASKS = initialData.tasks;
