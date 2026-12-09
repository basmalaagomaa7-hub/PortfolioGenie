import type { GithubSummary } from "./githubService";

/*
 * All prompts live in this file so they are easy to read and improve.
 * Prompt engineering techniques used:
 *   1. Role      - "system" tells the AI who it is.
 *   2. Rules     - clear limits: length, tone, and "do not invent facts".
 *   3. Example   - one short example shows the style we want (few-shot).
 *   4. Steps     - for About Me, the AI first finds the coding style.
 *   5. Format    - "return only the text" so we can show it directly.
 */

export interface Prompt {
  system: string;
  user: string;
}

export interface ProjectInput {
  title: string;
  description: string;
  technologies: string;
}

export interface AboutMeInput {
  name: string;
  title: string;
  skills: string[];
  projects: { title: string; technologies: string }[];
  github: GithubSummary | null;
}

/** Improves a project description for readability and SEO. */
export function projectPrompt(project: ProjectInput): Prompt {
  return {
    system:
      "You are a technical copywriter for junior developers. " +
      "You write clear, honest, search-friendly portfolio text.",
    user: `Rewrite the project description below.

Rules:
- 2 to 3 sentences, maximum 60 words.
- Start with what the project is and what it does.
- Use the technologies as natural keywords. Do not repeat them again and again.
- Short sentences, active voice, simple English.
- Use only facts from the input. Do not invent features, numbers or results.
- Return only the new description. No quotes, no title.

Example
Input: "i made a todo app with react it saves tasks in localstorage"
Output: A to-do app built with React that saves tasks in the browser using localStorage. Tasks stay saved after the page is refreshed.

Project title: ${project.title}
Technologies: ${project.technologies || "not given"}
Description: ${project.description}`,
  };
}

/** Suggests an About Me section based on the user's coding style. */
export function aboutMePrompt(input: AboutMeInput): Prompt {
  const projects = input.projects.map((p) => `${p.title} (${p.technologies || "no technologies given"})`);

  let githubText = "not given";
  if (input.github) {
    githubText =
      `most used languages: ${input.github.languages.join(", ") || "unknown"}; ` +
      `topics: ${input.github.topics.join(", ") || "none"}; ` +
      `recent repositories: ${input.github.repos.join(", ")}`;
  }

  return {
    system:
      "You are a career coach who writes professional About Me sections " +
      "for junior developers' portfolios.",
    user: `Write an About Me section for this developer.

First, think about the developer's coding style from the skills, projects and GitHub activity
(for example: front-end focused, builds full-stack apps, likes data or automation).
Do not show this thinking. Only write the final text.

Rules:
- First person ("I"), 3 to 4 sentences, maximum 80 words.
- Professional but friendly. Confident but honest, because this is a junior developer.
- Mention the coding style and the 2 or 3 strongest skills.
- Use only the information below. Do not invent years of experience, jobs or awards.
- Return only the paragraph. No title, no quotes.

Example of the tone
"I'm a front-end developer who enjoys turning ideas into clean, easy-to-use interfaces. I build with React and CSS, and I care about accessibility and simple code. I'm now looking for an internship where I can keep learning."

Developer
Name: ${input.name}
Title: ${input.title}
Skills: ${input.skills.join(", ") || "not given"}
Projects: ${projects.join("; ") || "not given"}
GitHub activity: ${githubText}`,
  };
}

/** The data we read from a CV. It has the same shape as the saved profile. */
export interface CvData {
  name: string;
  professionalTitle: string;
  bio: string;
  education: { institution: string; degree: string; startDate: string; endDate: string }[];
  skills: string[];
  projects: { title: string; description: string; technologies: string[]; link: string }[];
  experience: { role: string; organization: string; description: string }[];
  contact: { email: string; linkedin: string; github: string; website: string };
}

/** Reads a CV (the PDF is sent together with this prompt) and returns JSON. */
export function cvPrompt(): Prompt {
  return {
    system:
      "You are a careful CV reader. You copy information from a CV into a fixed JSON format.",
    user: `Read the attached CV and return the data as JSON.

Use exactly this shape:
{
  "name": "",
  "professionalTitle": "",
  "bio": "",
  "education": [{ "institution": "", "degree": "", "startDate": "", "endDate": "" }],
  "skills": [],
  "projects": [{ "title": "", "description": "", "technologies": [], "link": "" }],
  "experience": [{ "role": "", "organization": "", "description": "" }],
  "contact": { "email": "", "linkedin": "", "github": "", "website": "" }
}

Rules:
- Copy only what is written in the CV. Never invent anything.
- If something is not in the CV, use "" for text and [] for lists.
- professionalTitle is the job title of the person (for example "Front-end developer").
- bio is the summary or profile paragraph of the CV. Use "" if there is none.
- skills are short names (for example "React", "Git"), one per item.
- projects are personal, school or course projects. description is 1 or 2 sentences taken from the CV.
- experience is jobs, internships and volunteering. description is 1 or 2 sentences taken from the CV.
- Keep dates as written in the CV (for example "2022" or "Sep 2021").
- Return only the JSON. No explanation, no markdown.`,
  };
}
