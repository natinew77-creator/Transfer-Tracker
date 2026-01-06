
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

export const extractCoursesFromText = async (text: string, _apiKey?: string): Promise<ExtractionResult> => {
    try {
        const response = await fetch('/api/analyze-transcript', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Server Error: ${response.statusText}`);
        }

        const result = await response.json();

        // Handle legacy array format if exists
        if (Array.isArray(result)) {
            return { courses: result, total_credits_required: 60 };
        }

        return result;
    } catch (error) {
        if (import.meta.env.DEV) console.error('Error analyzing transcript:', error);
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
    _apiKey?: string
): Promise<AiAdvice> => {
    try {
        const response = await fetch('/api/advice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ courses, profile })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Server Error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        if (import.meta.env.DEV) console.error('Error getting AI advice:', error);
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
    // Implementation pending replacement with streaming logic


    return "";
};



export const streamChatWithAdvisor = async (
    messages: ChatMessage[],
    profile: ProfileContext,
    onChunk: (chunk: string) => void,
    tasks: TaskContext[],
    courses: CourseContext[],
    _apiKey?: string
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
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ messages, profile, tasks, courses, systemPrompt })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Server Error: ${response.statusText}`);
        }

        if (!response.body) throw new Error('No response body');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            // Simple parsing for streaming JSON objects from Gemini (via our proxy)
            let start = 0;
            let depth = 0;

            // Remove array brackets if present (Gemini streaming format)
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
        if (import.meta.env.DEV) console.error('Error chatting with advisor:', error);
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

export const parseTaskFromText = async (text: string, _apiKey?: string, profile?: ProfileContext) => {
    try {
        const response = await fetch('/api/parse-task', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, profile })
        });

        if (!response.ok) throw new Error('Server Error');

        return await response.json();
    } catch (error) {
        if (import.meta.env.DEV) console.error("Error parsing AI response:", error);
        return {
            title: "New Task",
            description: text, // Fallback to original text
            due_date: null,
            category: "General"
        };
    }
};
