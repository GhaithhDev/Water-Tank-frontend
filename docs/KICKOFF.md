# Kickoff — first prompt for Claude Code

**Before you paste it**, check this PC has the tools milestone 0 needs. Each command should print a version or "Logged in":

- `node -v` — Node.js LTS
- `pnpm -v` — install with `npm install -g pnpm` (`corepack enable` needs an admin terminal)
- `gh auth status` — install with `winget install GitHub.cli`, then `gh auth login`. If it complains about `GITHUB_TOKEN`, remove that environment variable first.

Then paste the text below into a new Claude Code session opened on this folder.

---

Read `CLAUDE.md`, `docs/PROJECT_CONTEXT.md`, `docs/ROADMAP.md` and the screen designs in `docs/design/screens.png` before doing anything. This prompt covers milestones 0–2 of the roadmap; don't start milestone 3 until I ask. At the end of each milestone, update its status in `docs/ROADMAP.md`.

We're starting the mobile app. Work in milestones, and stop at the end of each one so I can review it. I test on my iPhone with Expo Go, and on the Android emulator on my Windows PC. I don't have an Android phone or a Mac.

**Step 0 — Claude Code settings (do this first)**
`.claude/settings.json` is committed: it pre-approves common git/pnpm/gh commands and blocks force-pushes, hard resets and discarding work. If `.claude/settings.local.json` doesn't exist, copy it from `docs/setup/claude-settings.local.json` (it gives you read access to the backend repo and isn't committed), then tell me to restart the session so it takes effect.

**Milestone 0 — Project setup**
1. Propose the full list of dependencies you want for milestones 0–2 (Expo SDK, Expo Router, TanStack Query, i18n, charts, SVG, animation, fonts, secure storage, linting, testing), each with one line on why. Wait for my OK before installing.
2. Create the Expo app with TypeScript and pnpm in this repo, keeping the existing files, using the folder layout in `CLAUDE.md` (code under `src/`). Use the Expo SDK version that the current App Store Expo Go supports, since Expo Go only runs the latest SDK.
3. Strict TypeScript, ESLint and Prettier as described in `CLAUDE.md`; scripts for `lint`, `typecheck`, `test`.
4. A GitHub Actions workflow that runs install, lint, typecheck and tests on every pull request.
5. A README explaining, step by step for Windows: (a) how to run the app on my iPhone with Expo Go, and (b) how to install Android Studio, create an emulator with a Google Play system image, and run the app there.
6. Keep every milestone 0–2 dependency compatible with Expo Go, so I can test on my iPhone. Flag any package that isn't.
7. ADRs in `docs/adr/` for the chart, i18n and animation libraries (section 8 of the project context). The other open decisions there (login method, brand) belong to later milestones: don't decide them now.

**Milestone 1 — Foundations**
1. Theme tokens (colours, spacing, radii, typography) taken from the design; the chosen font loaded.
2. i18n with Arabic and English, language switching, and RTL that works across the whole app.
3. Navigation shell: onboarding, then the four bottom tabs (Home, Stats, Notifications, Settings), with My Tanks reachable from Home and Settings.
4. The mock data layer and feature hooks described in section 7 of the project context.

**Milestone 2 — Screens with mock data**
Build Onboarding, Home, My Tanks, Statistics, Notifications, Settings and the low-water alert modal to match the design, with loading, empty, error and offline states. Start `docs/api-needs.md` listing every endpoint and field the screens use.

Before calling any milestone done, run lint, typecheck and tests, commit on a branch, push it and open a pull request, and tell me exactly how to try it on my iPhone (Expo Go) and in the Android emulator. You can read the backend repo (path in `docs/PROJECT_CONTEXT.md`), but don't change it.
