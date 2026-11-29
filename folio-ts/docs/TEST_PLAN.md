# Test plan — Member 1 (Authentication & Home)

## Scope
Register, login, logout, session restore, protected routes, account management, navbar, home page.

## Approach
- **Automated:** Vitest + React Testing Library (`npm test`). Unit tests for validation and the service layer; flow tests for the screens.
- **Manual:** the checklist below, on desktop and phone width.

## Automated test cases
| ID | Scenario | Expected result | File |
|---|---|---|---|
| TC-01 | Submit empty register form | Errors for name and email | `src/test/auth-flow.test.tsx` |
| TC-02 | Passwords don't match | "Passwords don't match." | same |
| TC-03 | Valid registration | Profile page opens, Log out visible | same |
| TC-04 | Login with unknown account | "Email or password is incorrect." | same |
| TC-05 | Open /profile while logged out | Redirect to login with notice | same |
| TC-06 | Log out | Home page with Get started | same |
| UT-V | Name, email, password, confirm rules | Correct message or empty string | `src/utils/validation.test.ts` |
| UT-S | Register, duplicate email, login, wrong password, update name, change password, delete, stale session | See file | `src/services/authService.test.ts` |

## Manual test cases
| ID | Steps | Expected result | Result |
|---|---|---|---|
| MT-01 | Register, then refresh the page | Still logged in | |
| MT-02 | Log out, press browser Back | Protected page not shown | |
| MT-03 | Open site at 375px width, open menu | Menu opens and closes, links work | |
| MT-04 | Show/Hide button on password | Password becomes visible/hidden | |
| MT-05 | Change password, log out, log in with new one | Login works; old password fails | |
| MT-06 | Delete account | Confirmation shown; logged out; login fails | |
| MT-07 | Navigate with Tab key only | Focus ring visible on every control | |
| MT-08 | Edit `folio_users` in DevTools to invalid JSON, reload | App loads, no crash | |

## Entry and exit criteria
- Entry: code merged to `develop`, `npm run typecheck` passes.
- Exit: all automated tests pass, no open High-severity bugs.

## Bug reports
Log issues in `docs/BUG_REPORTS.md`.
