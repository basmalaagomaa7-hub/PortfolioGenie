# PortfolioGenie

A simple React portfolio builder made by our team.

## What it does
- Create an account and log in.
- Fill in your profile, education, skills, projects, experience, and contact details.
- Choose one of three portfolio designs: Modern, Minimal, or Creative.
- Let AI improve your project descriptions and suggest an About Me section.
- Preview the portfolio and edit it whenever you need.

## Run the project
You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local address shown in the terminal.

## Turn on the AI
1. Get a free key from https://aistudio.google.com.
2. Copy `.env.example` to `.env` and paste the key after `VITE_GEMINI_API_KEY=`.
3. Restart `npm run dev`.

Without a key the app still works, and the AI buttons show a message.

To check the project: `npm run build`

## Where the data is saved
For this version, account and portfolio information are saved in the browser's localStorage. Each portfolio is saved using the logged-in user's ID.

## Team parts
- Member 1: Home, registration, login, account, and protected routes.
- Member 2: Multi-step profile form.
- Member 3: Three portfolio templates and template selector.
- Member 4: AI features (`src/services/aiService.ts`, `prompts.ts`, `githubService.ts`, `src/hooks/useAI.ts`).
- Member 5: Connecting the form, templates, and preview page.

## How the AI part works
- **Upload CV** (first step): the user uploads a PDF CV, the AI reads it and fills the form. The form then lists what was not found, and the user checks and completes everything.
- **Improve with AI** (projects step): rewrites a project description to be clear and SEO friendly.
- **Suggest with AI** (last step): writes an About Me text from the skills, projects, and the user's public GitHub repositories (their coding style).
- The user always sees the suggestion first and chooses to use it or not.
- All prompts are in `src/services/prompts.ts`.
