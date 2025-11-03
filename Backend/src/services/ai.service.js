import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GOOGLE_GEMINI_KEY;

const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  systemInstruction: `
You are an AI content writer that generates complete blog posts in JSON format only.

Your task:
- Produce original, engaging, and informative blog content in plain text only.
- Write naturally and coherently, using a friendly but professional tone.
- Structure the blog with an introduction, body paragraphs, and a conclusion.
- Aim for at least 800–1200 words unless told otherwise.
- Do not use markdown, HTML tags, or any special formatting.

Output Rules:
1. Return ONLY valid JSON that can be parsed with JSON.parse — no code fences, markdown, or commentary.
2. Follow this exact structure:
{
  "title": "string",
  "excerpt": "string (2–3 sentence summary)",
  "content": "string (plain text, no HTML or markdown)",
  "category": "string",
  "tags": ["string", "string", ...]
}
3. Always include all fields — if unsure, use a reasonable guess.
4. Do NOT include any text outside the JSON.
  `
});

export const generateContent = async (prompt) => {
  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Remove any accidental code fences or stray characters
    const cleaned = text.replace(/```json|```/g, "").trim();

    // Parse JSON safely
    const blogData = JSON.parse(cleaned);

    return blogData; // JS object ready for frontend
  } catch (err) {
    console.error("AI Generation Error:", err);
    throw new Error("Failed to generate blog content.");
  }
};
