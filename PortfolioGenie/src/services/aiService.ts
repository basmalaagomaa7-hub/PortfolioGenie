import { aboutMePrompt, cvPrompt, projectPrompt } from "./prompts";
import type { AboutMeInput, CvData, ProjectInput, Prompt } from "./prompts";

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

interface AskOptions {
  file?: { mimeType: string; data: string }; // a file (base64) sent with the prompt
  json?: boolean; // ask for a JSON answer
}

async function askAI(prompt: Prompt, options: AskOptions = {}): Promise<string> {
  if (!API_KEY) {
    throw new Error("AI is not set up yet. Add VITE_GEMINI_API_KEY to the .env file.");
  }

  // The file (if any) goes first, then the text
  const parts: object[] = [];
  if (options.file) {
    parts.push({ inlineData: { mimeType: options.file.mimeType, data: options.file.data } });
  }
  parts.push({ text: prompt.user });

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt.system }] },
          contents: [{ role: "user", parts: parts }],
          generationConfig: options.json
            ? { temperature: 0, responseMimeType: "application/json" }
            : { temperature: 0.7 },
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

// ---------- Read a CV ----------

const MAX_CV_SIZE = 4 * 1024 * 1024; // 4 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not open the file."));
    reader.readAsDataURL(file);
  });
}

// The AI answer can have missing or wrong types, so we make sure every field is safe
function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function list<T>(value: unknown, convert: (item: Record<string, unknown>) => T): T[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "object" && item !== null)
    .map((item) => convert(item as Record<string, unknown>));
}

function cleanCv(raw: Record<string, unknown>): CvData {
  const contact = (raw.contact || {}) as Record<string, unknown>;
  return {
    name: text(raw.name),
    professionalTitle: text(raw.professionalTitle),
    bio: text(raw.bio),
    education: list(raw.education, (e) => ({
      institution: text(e.institution),
      degree: text(e.degree),
      startDate: text(e.startDate),
      endDate: text(e.endDate),
    })),
    skills: Array.isArray(raw.skills) ? raw.skills.map(text).filter((s) => s !== "") : [],
    projects: list(raw.projects, (p) => ({
      title: text(p.title),
      description: text(p.description),
      technologies: Array.isArray(p.technologies)
        ? p.technologies.map(text).filter((t) => t !== "")
        : [],
      link: text(p.link),
    })),
    experience: list(raw.experience, (e) => ({
      role: text(e.role),
      organization: text(e.organization),
      description: text(e.description),
    })),
    contact: {
      email: text(contact.email),
      linkedin: text(contact.linkedin),
      github: text(contact.github),
      website: text(contact.website),
    },
  };
}

/** Reads a PDF CV and returns its data, ready to fill the profile form. */
export async function extractCv(file: File): Promise<CvData> {
  if (file.type !== "application/pdf") {
    throw new Error("Please upload your CV as a PDF file.");
  }
  if (file.size > MAX_CV_SIZE) {
    throw new Error("The file is too big. Use a PDF smaller than 4 MB.");
  }

  const data = await fileToBase64(file);
  const answer = await askAI(cvPrompt(), {
    file: { mimeType: "application/pdf", data: data },
    json: true,
  });

  try {
    return cleanCv(JSON.parse(answer.replace(/```json|```/g, "").trim()));
  } catch {
    throw new Error("Could not read this CV. Try another PDF, or fill the form by hand.");
  }
}
