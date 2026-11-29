# Folio — Portfolio Builder

A team project: users create a profile, choose a template, and get an AI-assisted portfolio.
This repository currently contains **Member 1 — Authentication & Home**.

| Member | Area | Route |
|---|---|---|
| 1 | Authentication & Home | `/`, `/login`, `/register`, `/account` |
| 2 | Profile form | `/profile` |
| 3 | Templates & design | `/templates` |
| 4 | AI features | used inside the profile form |
| 5 | Preview & integration | `/preview` |

## Features (Member 1)
- Register and Login with validation and clear error messages
- Home page and responsive navbar (changes when logged in)
- Protected routes, session kept after refresh
- Account page: change name, change password, delete account

## System requirements
- Node.js 18 or newer (20 recommended) and npm 9+
- A modern browser (Chrome, Edge, Firefox, Safari)
- Optional: Docker 24+ with Docker Compose

## Installation
```bash
git clone <repository-url>
cd folio-portfolio-builder
npm install
```

## Configuration
No configuration is needed now. Data is stored in the browser's localStorage.
`.env.example` shows where a backend URL will go later.

## Run locally
```bash
npm run dev          # development server at http://localhost:5173
npm run build        # type-check and build to dist/
npm run preview      # serve the production build
npm run typecheck    # TypeScript check only
npm test             # run all automated tests once
```

## Run with Docker
```bash
docker compose up --build
# open http://localhost:8080
```

## Deployed version
`<add the deployment link here when Member 5 publishes it>`

## Project structure
```
src/
  types/        TypeScript types shared by the team (User, inputs)
  services/     data layer (localStorage now, REST API later)
  context/      AuthContext + useAuth hook
  components/   Navbar, ProtectedRoute, FormField
  pages/        Home, Login, Register, Account, Placeholder, NotFound
  utils/        validation and error helpers
  test/         test setup and end-to-end style flow tests
docs/           requirements, test plan, bug reports, branching
```

## How the other members use it
```tsx
import { useAuth } from "../context/AuthContext";
const { user } = useAuth();   // User | null
```
`User` = `{ id, name, email, createdAt }`. Save your own data under a key that
includes `user.id`, for example `folio_profile_${user.id}`. Replace your
`<Placeholder />` route in `src/App.tsx` with your page.

## API documentation (internal module API)
There is no HTTP API yet. The service layer in `src/services/authService.ts`
is built so it can be replaced by REST calls without touching the UI.

| Function | Purpose | Errors |
|---|---|---|
| `registerUser(input)` | create account and start session | duplicate email |
| `loginUser(input)` | check credentials, start session | wrong email or password |
| `logoutUser()` | end session | — |
| `getSessionUser()` | restore session on refresh | — |
| `updateUserRecord(id, changes)` | change name and/or password | wrong current password |
| `deleteUserRecord(id)` | delete account and session | — |

Suggested REST mapping for the Node + Express version:
`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`,
`GET /api/auth/me`, `PATCH /api/users/me`, `DELETE /api/users/me` (JWT in an
HTTP-only cookie).

## Security notes
- Passwords are never stored in plain text (SHA-256 for the demo only).
- Login errors use one message for wrong email and wrong password.
- For production, hash with bcrypt or argon2 on the server and use JWT.

## Team workflow
See `docs/BRANCHING.md`. Test plan: `docs/TEST_PLAN.md`.
