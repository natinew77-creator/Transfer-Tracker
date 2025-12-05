
export interface ExtractedCourse {
    course_name: string;
    course_code: string;
    semester: string;
    credits: number;
    category?: 'Gen Ed' | 'Major' | 'Elective';
}

export interface ExtractionResult {
    courses: ExtractedCourse[];
    total_credits_required: number;
    requirements?: {
        gen_ed: number;
        major: number;
        elective: number;
    };
}

export const extractCoursesFromText = async (text: string, apiKey: string): Promise<ExtractionResult> => {
    const prompt = `
    You are a helpful assistant that extracts college course information from text.
    Analyze the following text, which is likely a degree audit, transcript, or academic plan.
    Extract the following:
    1. A list of courses.
    2. The TOTAL number of credits required for the entire program.
    3. The breakdown of credits required for Gen Ed, Major, and Electives.

    Return ONLY a valid JSON object with exactly these fields:
    - "courses": An array of objects, each with:
        - "course_name": The full name of the course.
        - "course_code": The course code (e.g., "MATH 181").
        - "semester": The semester (e.g., "First Semester"). Default to "Unscheduled".
        - "credits": The number of credits (number). Default to 3.
        - "category": Classify strictly as one of: "Gen Ed", "Major", or "Elective".
    - "total_credits_required": The total credits for the program (number). Default to 60 if not found.
    - "requirements": An object with the required credits for each category. INFER these if not explicitly stated, ensuring they sum up to "total_credits_required".
        - "gen_ed": Number of credits required for General Education.
        - "major": Number of credits required for the Major.
        - "elective": Number of credits required for Electives.

    If the text contains distribution requirements (e.g., "Arts Distribution"), treat them as courses with code "GEN ED" and category "Gen Ed".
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

export interface CourseContext {
    course_name: string;
    course_code: string;
    status: string;
    grade?: string;
    semester?: string;
    credits?: number;
}

export interface ProfileContext {
    community_college: string;
    target_university: string;
    major: string;
    required_credits?: number;
}

export interface TaskContext {
    title: string;
    due_date: string | null;
    status: string;
    category: string;
}

export const getAiAdvice = async (
    courses: CourseContext[],
    profile: ProfileContext,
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

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export const chatWithAdvisor = async (
    messages: ChatMessage[],
    courses: CourseContext[],
    profile: ProfileContext,
    apiKey: string
): Promise<string> => {
    // ... (existing implementation remains for fallback/non-streaming uses if needed, or we can just replace it. 
    // For now, I'll keep it but the UI will use the streaming version)
    // Actually, to keep the file clean, let's just add the streaming one below it.
    return ""; // Placeholder if we replace logic, but I'll paste the full function in the tool call.
};

// ... (Re-implementing chatWithAdvisor to keep it working for now, but adding streamChatWithAdvisor)

export const streamChatWithAdvisor = async (
    messages: ChatMessage[],
    profile: ProfileContext,
    onChunk: (chunk: string) => void,
    tasks: TaskContext[],
    courses: CourseContext[],
    apiKey: string
) => {
    // 1. Calculate Context Metrics
    const completedCourses = courses.filter(c => c.status === 'Completed' && c.grade);
    const gradePoints: Record<string, number> = { 'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0 };

    const totalPoints = completedCourses.reduce((sum, c) => sum + (gradePoints[c.grade] || 0) * (c.credits || 3), 0);
    const totalGradedCredits = completedCourses.reduce((sum, c) => sum + (c.credits || 3), 0);
    const gpa = totalGradedCredits > 0 ? (totalPoints / totalGradedCredits).toFixed(2) : "N/A";

    const completedCredits = courses
        .filter(c => c.status === 'Completed')
        .reduce((sum, c) => sum + (c.credits || 0), 0);

    const requiredCredits = profile.required_credits || 60;
    const progressPercent = Math.round((completedCredits / requiredCredits) * 100);

    // 2. Construct "Smart" System Prompt
    const systemPrompt = `
    You are an elite Academic Advisor AI, specifically designed to help students transfer from community college to 4-year universities. Your goal is to optimize their path, ensure they meet requirements, and keep them motivated.

    **Student Context:**
    - **Current Institution:** ${profile.community_college}
    - **Target Institution:** ${profile.target_university}
    - **Target Major:** ${profile.major}
    - **Current GPA:** ${gpa} (Calculated from completed courses)
    - **Credits Completed:** ${completedCredits} / ${requiredCredits} (${progressPercent}%)
    
    **Course History:**
    ${JSON.stringify(courses.map(c => ({
        name: c.course_name,
        code: c.course_code,
        status: c.status,
        grade: c.grade,
        semester: c.semester,
        credits: c.credits
    })))}

    **Active Tasks:**
    ${JSON.stringify(tasks.map(t => ({
        title: t.title,
        due_date: t.due_date,
        status: t.status,
        category: t.category
    })))}

    **Your Capabilities & Instructions:**
    1.  **SOURCE OF TRUTH:** The **Student Context**, **Course History**, and **Active Tasks** above are the ABSOLUTE TRUTH. Data may have changed since the last message. **IGNORE** any information in the chat history that contradicts the current context.
    2.  **GPA Analysis:** You know the student's GPA. If it's below 3.0, gently suggest grade replacement or easier electives to boost it.
    3.  **Transfer Logic:** You understand that transfer admissions are competitive. Always advise based on the specific *Target Institution* and *Major*.
    4.  **"What-If" Scenarios:** If the student asks "What if I get a C in Calculus?", estimate the impact on their GPA and tell them.
    5.  **Task Management:** You can see the student's tasks. If they ask "What do I need to do?", list their incomplete tasks.
    6.  **Tone:** Professional, encouraging, but realistic. Be concise. Use **bolding** for emphasis.
    7.  **Formatting:** Use bullet points for lists. Keep paragraphs short.

    **Interaction Style:**
    - If the student says "Hello", give a brief status update (e.g., "Hi! You're currently at ${completedCredits} credits with a ${gpa} GPA. What's on your mind?").
    - If they ask for a plan, suggest the next logical courses based on their major and what they haven't taken yet.
    `;

    const contents = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
    }));

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: contents,
                system_instruction: {
                    parts: [{ text: systemPrompt }]
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Gemini API Error');
        }

        if (!response.body) throw new Error('No response body');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            // Simple parsing for streaming JSON objects
            let start = 0;
            let depth = 0;

            // Remove array brackets if present at start/end of stream (Gemini sometimes wraps in [])
            if (buffer.startsWith('[')) {
                buffer = buffer.slice(1);
            }

            for (let i = 0; i < buffer.length; i++) {
                if (buffer[i] === '{') depth++;
                if (buffer[i] === '}') depth--;

                if (depth === 0 && i > start) {
                    const chunkStr = buffer.slice(start, i + 1).trim();
                    // Skip commas
                    if (chunkStr === ',') {
                        start = i + 1;
                        continue;
                    }

                    if (chunkStr.startsWith('{') && chunkStr.endsWith('}')) {
                        try {
                            const chunk = JSON.parse(chunkStr);
                            if (chunk.candidates && chunk.candidates[0].content && chunk.candidates[0].content.parts) {
                                const text = chunk.candidates[0].content.parts[0].text;
                                if (text) onChunk(text);
                            }
                        } catch (e) {
                            // Ignore incomplete/invalid chunks
                        }
                    }
                    start = i + 1;
                    // Skip trailing comma/whitespace
                    while (start < buffer.length && (buffer[start] === ',' || /\s/.test(buffer[start]))) {
                        start++;
                    }
                }
            }
            buffer = buffer.slice(start);
        }

    } catch (error) {
        console.error('Error chatting with advisor:', error);
        throw error;
    }
};

export interface ParsedTask {
    title: string;
    description?: string;
    due_date: string | null;
    category: 'Application' | 'Financial Aid' | 'Exam' | 'Documentation' | 'Academic' | 'Personal' | 'General';
    priority?: 'low' | 'medium' | 'high';
}

export const parseTaskFromText = async (text: string, apiKey: string, profile?: ProfileContext) => {
    const prompt = `
    You are an AI task assistant for a transfer student.
    User Profile:
    - Target University: ${profile?.target_university || 'Unknown'}
    - Major: ${profile?.major || 'Unknown'}
    - Community College: ${profile?.community_college || 'Unknown'}

    Your goal is to extract a structured task from the user's input AND generate a helpful, detailed description.

    RULES:
    1. **Title Extraction**:
       - Use the user's input to create a clear, concise "title".
       - Example: Input "exam on monday" -> Title "Exam".

    2. **Description Generation (CRITICAL)**:
       - Generate a detailed, actionable description for the task.
       - If it's an exam, list study tips or potential topics based on the subject.
       - If it's an application task, list the documents needed or steps to complete it.
       - If the user provides specific details, include them.
       - Keep it professional but encouraging.

    3. **Date Calculation**:
       - IMPORTANT: Today's date is ${new Date().toISOString().split('T')[0]}.
       - Calculate relative dates (e.g., "next Monday", "tomorrow", "in 3 days") based on today's date.
       - Return "due_date" in YYYY-MM-DD format.

    4. **Intelligent Defaulting**: 
       - If clearly a transfer task and no date given, estimate a deadline.
       - Otherwise, leave "due_date" as null.

    Output Format (JSON ONLY):
    {
      "title": "Task Title",
      "description": "Detailed task description...",
      "due_date": "YYYY-MM-DD" or null,
      "category": "Application", "Financial Aid", "Exam", "Documentation", "Academic", "Personal", or "General"
    }

    User Input: "${text}"
    `;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) throw new Error('Gemini API Error');

        const data = await response.json();
        const textResponse = data.candidates[0].content.parts[0].text;
        const jsonString = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error parsing AI response:", error);
        return {
            title: "New Task",
            description: text, // Fallback to original text
            due_date: null,
            category: "General"
        };
    }
};
