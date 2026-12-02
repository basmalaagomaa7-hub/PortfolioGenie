import { aboutMePrompt, projectPrompt } from "./prompts";
import type { AboutMeInput, ProjectInput, Prompt } from "./prompts";

/*
 * Connects the app to the AI (Google Gemini, free key from aistudio.google.com).
 * The key and model are read from the .env file (see .env.example).
 * To use another AI provider, change only the askAI function.
 *
 * Note: a key used in the browser can be seen by anyone who opens the site.
 * This is fine for a course project. A real product would call the AI
 * from a small backend server instead.
 */

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const MODEL = (import.meta.env.VITE_AI_MODEL as string | undefined) || "gemini-3.1-flash-lite";

async function askAI(prompt: Prompt): Promise<string> {
  if (!API_KEY) {
    throw new Error("AI is not set up yet. Add VITE_GEMINI_API_KEY to the .env file.");
  }

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: "user", parts: [{ text: prompt.user }] }],
          generationConfig: { temperature: 0.7 },
        }),
      }
    );
  } catch {
    throw new Error("Could not reach the AI. Check your internet connection.");
  }

  if (response.status === 429) {
    throw new Error("Too many AI requests. Wait a minute and try again.");
  }
  if (!response.ok) {
    throw new Error("The AI service returned an error. Check the key and model name in .env.");
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("The AI sent an empty answer. Try again.");
  }
  return String(text).trim();
}

/** Rewrites a project description so it is clearer and SEO friendly. */
export function improveProjectDescription(project: ProjectInput): Promise<string> {
  return askAI(projectPrompt(project));
}

/** Suggests an About Me section from the user's skills, projects and GitHub. */
export function suggestAboutMe(input: AboutMeInput): Promise<string> {
  return askAI(aboutMePrompt(input));
}
