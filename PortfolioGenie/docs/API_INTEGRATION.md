# API Integration

PortfolioGenie uses two external APIs. Both are called from the browser with `fetch`, inside the `src/services` folder, so components never contain API code.

| API | Used for | Needs a key |
|---|---|---|
| Google Gemini API | Reading a CV, improving project descriptions, suggesting an About Me text | Yes (free key) |
| GitHub REST API | Reading the user's public repositories to understand their coding style | No |

## How a request flows

```
Component (ProfileForm)  ->  useAI hook  ->  service (aiService / githubService)  ->  API
        ^                                                                              |
        +------------------- suggestion shown to the user  <---------------------------+
```

1. The user clicks a button, for example **Suggest with AI**.
2. `ProfileForm` calls `ai.run(...)` from the `useAI` hook. The hook turns `loading` on.
3. The service builds the prompt (`prompts.ts`) and sends the request.
4. The answer comes back and is shown in a suggestion box. The user chooses **Use this text** or **Dismiss**.
5. If anything fails, the hook catches the error and the form shows a clear message.

## 1. Google Gemini API

- **Endpoint:** `POST https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent`
- **File:** `src/services/aiService.ts` (prompts are in `src/services/prompts.ts`)
- **Authentication:** the key is sent in the `x-goog-api-key` header.

### Setup
1. Create a free key at https://aistudio.google.com.
2. Copy `.env.example` to `.env` and fill in:
```
VITE_GEMINI_API_KEY=your_key_here
VITE_AI_MODEL=gemini-3.1-flash-lite
```
3. Restart `npm run dev`. The `.env` file is ignored by Git, so the key is not uploaded.

### Request
```json
{
  "systemInstruction": { "parts": [{ "text": "<role>" }] },
  "contents": [{ "role": "user", "parts": [{ "text": "<task and rules>" }] }],
  "generationConfig": { "temperature": 0.7 }
}
```
For CV reading, the PDF is added as an extra part (`inlineData` with `mimeType: application/pdf` and the file in base64), and `generationConfig` uses `responseMimeType: application/json` so the answer is JSON.

### Response
The text is read from `candidates[0].content.parts[0].text`. For the CV, the JSON is parsed and every field is checked (`cleanCv`) before filling the form.

### Functions
| Function | Purpose |
|---|---|
| `improveProjectDescription(project)` | Rewrites a description (max 60 words, clear, keyword friendly, no invented facts) |
| `suggestAboutMe(data)` | Writes an About Me (max 80 words) from skills, projects and GitHub data |
| `extractCv(file)` | Reads a PDF CV (max 4 MB) and returns the profile data |

### Error handling
| Situation | Message shown to the user |
|---|---|
| No key in `.env` | AI is not set up yet. Add VITE_GEMINI_API_KEY to the .env file. |
| No internet | Could not reach the AI. Check your internet connection. |
| HTTP 429 (too many requests) | Too many AI requests. Wait a minute and try again. |
| Other HTTP error | The AI service returned an error. Check the key and model name in .env. |
| Empty answer | The AI sent an empty answer. Try again. |
| CV is not a PDF / too big / unreadable | Messages that explain the problem and suggest filling the form by hand |

## 2. GitHub REST API

- **Endpoint:** `GET https://api.github.com/users/{username}/repos?per_page=30&sort=pushed`
- **File:** `src/services/githubService.ts`
- **Authentication:** none (public data only).

The username can be written as `octocat`, `@octocat` or a full GitHub link. The service:
1. ignores forked repositories,
2. counts the programming languages and keeps the 4 most used,
3. collects up to 6 topics and the names of the 5 most recent repositories,
4. returns this summary to the About Me prompt as the user's "coding style".

If there is no username, the user does not exist, or GitHub cannot be reached, the service returns `null` and the AI writes from the skills and projects only. The app never stops because of GitHub.

## Security and limits
- A key used in the browser can be seen by anyone who opens the site. This is acceptable for a course project. A real product should call the AI from a small backend server.
- The free Gemini plan has request limits, so the buttons are disabled while a request is running.
- The CV is sent to Google's AI service to be read. The form tells the user this.
- The model name can be changed in `.env` without changing code.
