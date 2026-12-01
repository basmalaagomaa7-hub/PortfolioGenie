# PortfolioGenie

A simple React portfolio builder made by our team.

## What it does
- Create an account and log in.
- Fill in your profile, education, skills, projects, experience, and contact details.
- Choose one of three portfolio designs: Modern, Minimal, or Creative.
- Preview the portfolio and edit it whenever you need.

## Run the project
You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local address shown in the terminal.

To check the project:

```bash
npm run typecheck
npm test
npm run build
```

## Where the data is saved
For this version, account and portfolio information are saved in the browser's localStorage. Each portfolio is saved using the logged-in user's ID.

## Team parts
- Member 1: Home, registration, login, account, and protected routes.
- Member 2: Multi-step profile form.
- Member 3: Three portfolio templates and template selector.
- Member 5: Connecting the form, templates, and preview page.

The AI content improvement part still needs its own implementation and API connection. The current version does not call an AI service.
