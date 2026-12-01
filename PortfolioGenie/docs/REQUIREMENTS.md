# Member 1 — Requirements

## Stakeholders
| Stakeholder | Need |
|---|---|
| Visitor / job seeker | Understand the product, create an account fast |
| Registered user | Log in, stay logged in, manage the account |
| Other team members | A stable `useAuth()` and protected routes to build on |
| Lecturer / assessor | Clean, documented, tested code |

## User stories and acceptance criteria
**US-1 Register.** As a visitor, I want to create an account so my portfolio is saved.
- Name, email, password, and confirmation are required.
- Invalid email, password under 8 characters or without a letter and number, and mismatched passwords show a clear message under the field.
- An email that already exists is rejected with a message.
- After success I am logged in and sent to the profile page.

**US-2 Log in.** As a user, I want to log in so I can continue my work.
- Wrong email or password shows one clear error.
- After success I go to the page I tried to open, or to the profile page.

**US-3 Stay logged in.** As a user, I want to stay logged in after refreshing.
- Refreshing any page keeps me logged in until I log out.

**US-4 Home and navigation.** As a visitor, I want to understand the product and move around.
- Home explains the idea and has a Get started button.
- The navbar shows Log in / Create account when logged out, and Profile, Templates, Preview, Account, Log out when logged in.
- The navbar works on phones (menu button).

**US-5 Protected pages.** As the team, we want private pages hidden from visitors.
- Opening /profile, /templates, /preview, or /account while logged out redirects to login.

**US-6 Manage account.** As a user, I want to change my name or password, or delete my account.
- Changing the password requires the current password.
- Deleting asks for confirmation and logs me out.

## Functional requirements
FR-1 Register · FR-2 Login · FR-3 Logout · FR-4 Session restore · FR-5 Protected routes · FR-6 Home page · FR-7 Responsive navbar · FR-8 Update name · FR-9 Change password · FR-10 Delete account

## Non-functional requirements
- **Security:** passwords stored only as hashes; one generic login error; inputs validated before use.
- **Usability:** errors appear next to the field; visible keyboard focus; labels on all inputs.
- **Performance:** pages respond instantly on a normal laptop (local storage only).
- **Reliability:** corrupted storage data does not crash the app.
- **Maintainability:** TypeScript, separated service layer, automated tests.
- **Compatibility:** latest Chrome, Edge, Firefox, Safari; phone, tablet, laptop.
