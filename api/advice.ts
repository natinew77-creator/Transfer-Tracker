export const config = {
    runtime: 'edge',
};

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    try {
        const { courses, profile } = await req.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return new Response('Server configuration error: Missing API Key', { status: 500 });
        }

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
    ${JSON.stringify(courses.map((c: any) => ({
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
            return new Response(JSON.stringify({ error: errorData.error?.message || 'Gemini API Error' }), {
                status: response.status,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        return new Response(jsonString, {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        if (process.env.NODE_ENV === 'development') console.error('Error in advice:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}
