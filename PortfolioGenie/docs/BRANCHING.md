# Branching strategy and commit rules

We use **feature branching**.

- `main` — always working; only changed through pull requests.
- `develop` — where finished features are combined and tested.
- `feature/<member>-<topic>` — one branch per piece of work, for example
  `feature/member1-auth`, `feature/member2-profile-form`.

## Workflow
1. Update: `git checkout develop && git pull`
2. Create your branch: `git checkout -b feature/member1-auth`
3. Commit small and often.
4. Push and open a pull request into `develop`.
5. Another member reviews it. Merge after tests pass (`npm test`).
6. Member 5 merges `develop` into `main` for releases.

## Commit messages
Format: `type: short description in present tense`

Types: `feat`, `fix`, `docs`, `test`, `style`, `refactor`, `chore`.

Examples:
- `feat: add register page with validation`
- `fix: keep session after page refresh`
- `test: add login flow tests`

## Pull request description
Include: what changed, how to test it, screenshots for UI changes, and linked issue.
