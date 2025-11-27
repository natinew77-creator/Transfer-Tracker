
export interface ExtractedCourse {
    course_name: string;
    course_code: string;
    semester: string;
    credits: number;
}

export interface ExtractionResult {
    courses: ExtractedCourse[];
    total_credits_required: number;
}

export const extractCoursesFromText = async (text: string, apiKey: string): Promise<ExtractionResult> => {
    const prompt = `
    You are a helpful assistant that extracts college course information from text.
    Analyze the following text and extract:
    1. A list of courses.
    2. The TOTAL number of credits required for the entire program (look for "Total Credits", "Program Total", etc.). If not found, default to 60.

    Return ONLY a valid JSON object with exactly two fields:
    - "courses": An array of objects, each with:
        - "course_name": The full name of the course.
        - "course_code": The course code (e.g., "MATH 181").
        - "semester": The semester (e.g., "First Semester"). Default to "Unscheduled".
        - "credits": The number of credits for this course (number). Default to 3 if not specified.
    - "total_credits_required": The total credits for the program (number).

    If the text contains distribution requirements, treat them as courses with code "GEN ED".
    Do not include any markdown formatting. Just the raw JSON string.

    Text to analyze:
    ${text}
  `;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            const errorMessage = errorData.error?.message || response.statusText || 'Unknown error';
            throw new Error(`Gemini API Error: ${errorMessage}`);
        }

        const data = await response.json();

        if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content.parts[0].text) {
            throw new Error('No response from Gemini');
        }

        const responseText = data.candidates[0].content.parts[0].text.trim();
        const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        const result = JSON.parse(jsonString);

        // Handle case where AI might return just the array (backward compatibility attempt, though prompt says object)
        if (Array.isArray(result)) {
            return { courses: result, total_credits_required: 60 };
        }

        return result;
    } catch (error) {
        console.error('Error calling Gemini API:', error);
        throw error;
    }
};

export interface AiAdvice {
    status: 'On Track' | 'At Risk' | 'Needs Attention';
    gpa_analysis: string;
    timeline_check: string;
    next_steps: {
        step: string;
        url?: string;
    }[];
}

export const getAiAdvice = async (
    courses: any[],
    profile: any,
    apiKey: string
): Promise<AiAdvice> => {
    const prompt = `
    You are an expert academic advisor helping a student transfer to a 4-year university.
    
    Student Profile:
    - Current College: ${profile.community_college}
    - Target University: ${profile.target_university}
    - Major: ${profile.major}
    
    Goal:
    - Transfer within 2 years.
    - Maintain a GPA above 3.5.
    
    Current Progress:
    ${JSON.stringify(courses.map(c => ({
        name: c.course_name,
        code: c.course_code,
        status: c.status,
        grade: c.grade,
        semester: c.semester,
        credits: c.credits
    })))}
    
    Analyze their progress against their goals.
    Return ONLY a valid JSON object with the following fields:
    - "status": One of "On Track", "At Risk", or "Needs Attention".
    - "gpa_analysis": Specific advice on their GPA.
    - "timeline_check": Are they taking enough courses to finish in 2 years?
    - "next_steps": An array of 3-5 concrete, actionable steps. Each step must be an object with:
        - "step": The description of the step (string).
        - "url": A relevant, VALID, and LIVE URL found via Google Search.
          - USE GOOGLE SEARCH to find the official, current page for this step (e.g., the specific university's transfer admissions page, the actual ARTSYS system login, or the current application portal).
          - Do not guess. Use the search result link.
    
    Do not include any markdown formatting. Just the raw JSON string.
  `;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                tools: [{
                    google_search: {}
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Gemini API Error');
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(jsonString);
    } catch (error) {
        console.error('Error getting AI advice:', error);
        throw error;
    }
};
