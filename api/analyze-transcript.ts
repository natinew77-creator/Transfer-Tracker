import type { VercelRequest, VercelResponse } from '@vercel/node';

export const config = {
    runtime: 'edge', // Use Edge Runtime for speed
};

export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    try {
        const { text } = await req.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return new Response('Server configuration error: Missing API Key', { status: 500 });
        }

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
            const errorMessage = errorData.error?.message || response.statusText;
            return new Response(`Gemini API Error: ${errorMessage}`, { status: response.status });
        }

        const data = await response.json();

        // Validation moved to here to ensure we send good data back
        if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content.parts[0].text) {
            return new Response('No response from Gemini', { status: 502 });
        }

        const responseText = data.candidates[0].content.parts[0].text.trim();
        const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Verify it parses before sending back
        const result = JSON.parse(jsonString);

        return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        console.error('Error in analyze-transcript:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}
