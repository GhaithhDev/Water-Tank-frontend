# Kickoff — first prompt for Claude Code

Paste the text below into a new Claude Code session opened on this folder.

---

Read `CLAUDE.md`, `docs/PROJECT_CONTEXT.md`, `docs/ROADMAP.md` and the screen designs in `docs/design/screens.png` before doing anything. This prompt covers milestones 0–2 of the roadmap; don't start milestone 3 until I ask. At the end of each milestone, update its status in `docs/ROADMAP.md`.

We're starting the mobile app. Work in milestones, and stop at the end of each one so I can review it. I test on my iPhone with Expo Go, and on the Android emulator on my Windows PC. I don't have an Android phone or a Mac.

**Step 0 — Claude Code settings (do this first)**
Copy `docs/setup/claude-settings.json` to `.claude/settings.json` and `docs/setup/claude-settings.local.json` to `.claude/settings.local.json` (create the `.claude` folder). They pre-approve common git/pnpm commands, block force-pushes and hard resets, and give you read access to the other repo. Then tell me to restart the session so they take effect.

**Milestone 0 — Project setup**
1. Propose the full list of dependencies you want for milestones 0–2 (Expo SDK, Expo Router, TanStack Query, i18n, charts, SVG, animation, fonts, secure storage, linting, testing), each with one line on why. Wait for my OK before installing.
2. Create the Expo app with TypeScript and pnpm, using the folder layout in `CLAUDE.md` (code under `src/`).
3. Strict TypeScript, ESLint and Prettier as described in `CLAUDE.md`; scripts for `lint`, `typecheck`, `test`.
4. A GitHub Actions workflow that runs install, lint, typecheck and tests on every pull request.
5. A README explaining, step by step for Windows: (a) how to run the app on my iPhone with Expo Go, and (b) how to install Android Studio, create an emulator with a Google Play system image, and run the app there.
6. Keep every milestone 0–2 dependency compatible with Expo Go, so I can test on my iPhone. Flag any package that isn't.
7. ADRs in `docs/adr/` for each choice from section 8 of the project context.

**Milestone 1 — Foundations**
1. Theme tokens (colours, spacing, radii, typography) taken from the design; the chosen font loaded.
2. i18n with Arabic and English, language switching, and RTL that works across the whole app.
3. Navigation shell: onboarding, then the four bottom tabs (Home, Stats, Notifications, Settings), with My Tanks reachable from Home and Settings.
4. The mock data layer and feature hooks described in section 7 of the project context.

**Milestone 2 — Screens with mock data**
Build Home, My Tanks, Statistics, Notifications, Settings and the low-water alert modal to match the design, with loading, empty, error and offline states. Start `docs/api-needs.md` listing every endpoint and field the screens use.

Before calling any milestone done, run lint, typecheck and tests, commit on a branch, push it and open a pull request, and tell me exactly how to try it on my iPhone (Expo Go) and in the Android emulator. You can read the backend repo (path in `docs/PROJECT_CONTEXT.md`), but don't change it.
