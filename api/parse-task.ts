export const config = {
    runtime: 'edge',
};

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    let text = '';
    let profile: any = null;

    try {
        const body = await req.json().catch(() => ({}));
        text = body.text || '';
        profile = body.profile || null;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return new Response('Server configuration error: Missing API Key', { status: 500 });
        }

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

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Gemini API Error');
        }

        const data = await response.json();
        const textResponse = data.candidates[0].content.parts[0].text;
        const jsonString = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();

        return new Response(jsonString, {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        if (process.env.NODE_ENV === 'development') console.error('Error in parse-task:', error);
        // Return a fallback response in case of error, just like the client-side did, but wrapped in JSON
        return new Response(JSON.stringify({
            title: "New Task",
            description: text, // Fallback to original text matches behavior in gemini.ts
            due_date: null,
            category: "General",
            _isFallback: true // Internal flag if needed
        }), {
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
