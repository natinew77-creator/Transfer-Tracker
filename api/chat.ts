export const config = {
    runtime: 'edge', // Edge is required for streaming
};

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    try {
        const { messages, profile, courses, tasks } = await req.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return new Response('Server configuration error: Missing API Key', { status: 500 });
        }

        // 1. Calculate Context Metrics (replicated from client)
        const completedCourses = courses.filter((c: any) => c.status === 'Completed' && c.grade);
        const gradePoints: Record<string, number> = { 'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0 };

        const totalPoints = completedCourses.reduce((sum: number, c: any) => sum + (gradePoints[c.grade] || 0) * (c.credits || 3), 0);
        const totalGradedCredits = completedCourses.reduce((sum: number, c: any) => sum + (c.credits || 3), 0);
        const gpa = totalGradedCredits > 0 ? (totalPoints / totalGradedCredits).toFixed(2) : "N/A";

        const completedCredits = courses
            .filter((c: any) => c.status === 'Completed')
            .reduce((sum: number, c: any) => sum + (c.credits || 0), 0);

        const requiredCredits = profile.required_credits || 60;
        const progressPercent = Math.round((completedCredits / requiredCredits) * 100);

        // 2. Construct "Smart" System Prompt
        const systemPrompt = `
    You are an elite Academic Advisor AI, specifically designed to help students transfer to 4-year universities. Your goal is to optimize their path, ensure they meet requirements, and keep them motivated.

    **Student Context:**
    - **Current Institution:** ${profile.community_college}
    - **Target Institution:** ${profile.target_university}
    - **Target Major:** ${profile.major}
    - **Current GPA:** ${gpa} (Calculated from completed courses)
    - **Credits Completed:** ${completedCredits} / ${requiredCredits} (${progressPercent}%)
    
    **Course History:**
    ${JSON.stringify(courses.map((c: any) => ({
            name: c.course_name,
            code: c.course_code,
            status: c.status,
            grade: c.grade,
            semester: c.semester,
            credits: c.credits
        })))}

    **Active Tasks:**
    ${JSON.stringify(tasks.map((t: any) => ({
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

        const contents = messages.map((m: any) => ({
            role: m.role,
            parts: [{ text: m.content }]
        }));

        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?key=${apiKey}`, {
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

        if (!geminiResponse.ok) {
            const errorData = await geminiResponse.json();
            throw new Error(errorData.error?.message || 'Gemini API Error');
        }

        // Just Proxy the stream directly back to the client!
        return new Response(geminiResponse.body, {
            headers: {
                'Content-Type': 'application/json', // Gemini sends streaming JSON
                'Transfer-Encoding': 'chunked'
            }
        });

    } catch (error: any) {
        if (process.env.NODE_ENV === 'development') console.error('Error in chat:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
