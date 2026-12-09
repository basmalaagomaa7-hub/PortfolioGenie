# PortfolioGenie

An AI-powered portfolio builder for junior developers. The user fills in a simple form (or uploads a CV), chooses a template, and gets a ready portfolio page. AI helps write and improve the text.

Made for the DEPI graduation project, React Front-End track.

## What it does
- Create an account and log in.
- Upload a PDF CV and let AI fill the form, then review and complete it.
- Fill in your profile, education, skills, projects, experience, and contact details in four steps.
- Let AI improve your project descriptions and suggest an About Me section from your skills, projects, and GitHub.
- Choose one of three portfolio designs: Modern, Minimal, or Creative.
- Preview the portfolio and edit it whenever you need.

## Technologies used
| Technology | Use |
|---|---|
| React 18 | Components, hooks (`useState`, `useEffect`, custom hook `useAI`), Context API |
| React Router 6 | Pages, protected routes, navigation from code |
| TypeScript | Typed pages, services, and utilities |
| Vite | Development server and build |
| Google Gemini API | AI text and CV reading |
| GitHub REST API | Reading the user's public repositories |
| localStorage | Saving accounts, profile, and chosen template in the browser |
| CSS | Responsive layout with shared design variables |

## Dependencies
Installed with `npm install` (see `package.json`).

- Runtime: `react`, `react-dom`, `react-router-dom`
- Development: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`

## Run the project
You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local address shown in the terminal (usually http://localhost:5173).

To check the project before delivering: `npm run build`

## Turn on the AI
1. Get a free key from https://aistudio.google.com.
2. Copy `.env.example` to `.env` and paste the key after `VITE_GEMINI_API_KEY=`.
3. Restart `npm run dev`.

Without a key the app still works, and the AI buttons show a message.

## How the AI part works
- **Upload CV** (first step): the user uploads a PDF CV, the AI reads it and fills the form. The form then lists what was not found, and the user checks and completes everything.
- **Improve with AI** (projects step): rewrites a project description to be clear and SEO friendly.
- **Suggest with AI** (last step): writes an About Me text from the skills, projects, and the user's public GitHub repositories (their coding style).
- The user always sees the suggestion first and chooses to use it or not.
- All prompts are in `src/services/prompts.ts`.

See `docs/API_INTEGRATION.md` for the APIs and how they are connected.

## Project structure
```
docs/            Project documentation (PDF) and API integration guide
design/          UI/UX design: personas, wireframes, design system
presentation/    Final presentation (PowerPoint)
infographic/     Project infographic
src/
  pages/         Home, Login, Register, Profile, Templates, Preview, Account
  components/    Navbar, ProtectedRoute, ProfileForm, AiSuggestion, TemplateSelector
  templates/     The three portfolio templates and shared helpers
  context/       AuthContext (who is logged in)
  hooks/         useAI custom hook
  services/      authService, aiService, githubService, prompts
  utils/         Validation and error messages
  types/         Shared types
```

## Where the data is saved
For this version, account and portfolio information are saved in the browser's localStorage. Each portfolio is saved using the logged-in user's ID.

## Team parts
- Member 1: Home, registration, login, account, and protected routes.
- Member 2: Multi-step profile form.
- Member 3: Three portfolio templates and template selector.
- Member 4: AI features (`src/services/aiService.ts`, `prompts.ts`, `githubService.ts`, `src/hooks/useAI.ts`).
- Member 5: Connecting the form, templates, and preview page.

## Delivery files (DEPI)
| Requirement | Location |
|---|---|
| Source code | `src/` |
| Project documentation | `docs/PROJECT_DOCUMENTATION.pdf` |
| README | this file |
| API integration | `docs/API_INTEGRATION.md` |
| UI/UX design | `design/UI_UX_DESIGN.pdf` |
| Presentation | `presentation/` |
| Infographic | `infographic/` |
PortfolioGenie – A team project for creating personalized portfolios.
Project Contributors

This project was developed collaboratively by a dedicated team of developers.

PortfolioGenie

An AI-powered portfolio builder designed to help users create professional portfolios with customizable templates and personalized content.

Features:

* User Authentication
* Profile Management
* Multiple Portfolio Templates
* AI-Powered Content Generation
* Live Portfolio Preview
