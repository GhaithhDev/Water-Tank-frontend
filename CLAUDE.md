# CLAUDE.md — Water Tank Monitoring

This is a commercial product that will run for years and hold customers' data. Every change is written to be maintained, scaled and debugged by someone else later. Prefer boring, proven solutions over clever ones. When a rule here conflicts with a quick fix, the rule wins; if a rule is wrong, change this file in the same PR and say why.

**Before any task, also read this repo's `docs/PROJECT_CONTEXT.md` (what this repo builds, what's decided, where the other repos are) and `docs/ROADMAP.md` (which milestone we're in).**

## 1. The product in one paragraph

Battery-powered sensors (ESP32-C3 + JSN-SR04T ultrasonic, 3×AA) sit on top of water tanks, wake every 15–30 minutes, measure the distance to the water, send it over Wi-Fi and sleep again. A NestJS API stores readings in PostgreSQL, turns them into levels and litres, detects "water has arrived / stopped" events and sends push notifications. A native React Native (Expo) app, Android first and iOS later, shows groups of tanks with levels, history and analytics. Market: Jordan, so Arabic and English from day one.

## 2. Repository layout

Three separate repositories. This file is shared by all three; each repo keeps a copy at its root, and a change to the shared rules is made in all three.

| Repo | GitHub | What it holds |
|---|---|---|
| **app** | `GhaithhDev/Water-Tank-frontend` | Expo app (Android first, then iOS; no web build) |
| **api** | `GhaithhDev/Water-Tank-backend` | NestJS backend (REST, jobs, notifications), plus `infra/` for Docker Compose, Caddy, backup/restore/deploy scripts |
| **firmware** | not created yet | ESP32-C3 firmware (PlatformIO) |

Local folder paths of the other repos are in each repo's `docs/PROJECT_CONTEXT.md`.

**app repo layout**
```
src/
  app/          Expo Router routes (screens only wire things together)
  features/     One folder per feature: tanks, groups, alerts, stats, settings, onboarding
  components/   Shared UI components (no feature logic)
  api/          Generated API client — never edited by hand
  i18n/         Translations (ar, en) and RTL helpers
  theme/        Colours, spacing, typography tokens
  lib/          Small shared utilities
docs/adr/
```

**api repo layout**
```
src/
  modules/      One NestJS module per domain area
  domain/       Pure TypeScript domain logic (level/volume maths, fill detection) — no I/O
  db/           Drizzle schema and migrations
  common/       Cross-cutting code: config, logging, errors, auth guards
openapi/        Generated openapi.json, committed
infra/
  compose/      docker-compose.yml, Caddyfile, env templates
  scripts/      backup, restore, deploy scripts
docs/adr/
```

**The API contract between repos**
- The API is the single source of truth. Its request/response schemas are zod schemas, and the API generates an OpenAPI spec (`openapi/openapi.json`) from them on every build. The spec is committed, so every change to it shows up in review.
- The app never hand-writes API types. Its client in `src/api/` is generated from the published spec (orval, with TanStack Query hooks). Updating the API means regenerating the client; a mismatch becomes a type error at build time.
- API CI compares the new spec with the last released one and fails on breaking changes to `/v1` (removed fields, changed types, new required inputs). Breaking changes go to `/v2`.
- Feature work that touches both sides: merge and deploy the API change first (additive and backward compatible), then the app change. Never ship an app that needs an API change that isn't live yet.
- `src/domain/` in the API has zero dependencies on NestJS, databases or the network. It is the most heavily tested code we have. The app does no domain maths: it displays values the API computed.

## 3. Tech decisions (change only with an ADR)

| Area | Choice | Why |
|---|---|---|
| Language | TypeScript, `strict: true`, `noUncheckedIndexedAccess: true` | One language for API, app and shared code |
| Runtime | Current Node.js LTS, arm64 images | The Oracle Ampere server is Arm |
| API | NestJS, REST under `/v1` | Structure and DI the team knows |
| Validation | zod schemas in the API, exported as OpenAPI | One source of truth for the API shape |
| API client (app) | Generated from OpenAPI with orval + TanStack Query | No hand-written types to drift |
| Database | PostgreSQL, Drizzle ORM, SQL migrations checked in | Full SQL control for time-series queries |
| Jobs / queue | pg-boss (runs on Postgres) | No Redis to run or pay for on one server |
| App | Expo + Expo Router, TanStack Query | One codebase for Android and iOS; no web target |
| Push | Expo Push Service | Free, one API for Android and iOS |
| Firmware | PlatformIO, Arduino framework on ESP32-C3 | Simple, well-documented |
| Hosting | One Oracle VM, Docker Compose, Caddy for HTTPS | See project plan |
| Tests | Vitest (api unit), jest-expo (app, see app ADR 0004), real Postgres for integration | Fast, and no mocked database surprises; jest-expo is Expo's supported React Native setup |

Do not add a new runtime dependency without saying in the PR what it does, why existing code can't, and its licence. Prefer the standard library and existing dependencies.

## 4. General code rules

**Naming**
- Names say what a thing is in business terms: `tankCapacityLitres`, not `cap`, `val`, `data`, `tmp`.
- Units go in the name whenever a number has one: `distanceMm`, `batteryMv`, `intervalSeconds`, `volumeLitres`.
- Booleans read as questions: `isOnline`, `hasActiveFill`.
- Files: `kebab-case.ts`. Classes and types: `PascalCase`. Functions and variables: `camelCase`. Constants: `UPPER_SNAKE_CASE`. Database: `snake_case`.

**Functions and modules**
- One function does one thing. If its name needs "and", split it.
- Keep functions short enough to read without scrolling; extract helpers with clear names instead of adding comments.
- No magic numbers. Every threshold lives in a named constant or config with its unit and a comment saying where the value came from.
- Return early instead of nesting.
- No dead code, no commented-out code, no `TODO` without an issue link.

**Types**
- No `any`. Use `unknown` and narrow it.
- No non-null assertions (`!`) except in tests.
- Model states with discriminated unions, not loose optional fields.
- IDs are branded types (`DeviceId`, `TankId`) so they can't be mixed up.

**Comments**
- Comments explain *why*, not *what*. The code says what.
- Every non-obvious number, workaround or hardware quirk gets a comment with the reason.

**Errors**
- Never swallow an error. Either handle it meaningfully or let it propagate.
- Expected failures (device not found, tank not owned by user) are typed results or domain exceptions, mapped to HTTP status codes in one place.
- Unexpected failures crash loudly in development and are logged with context in production.

## 5. Data rules (these protect the business)

**Units and numbers**
- Store measurements as integers in base units: millimetres, millivolts, litres (or millilitres if precision needs it), seconds. No floats in the database for measured values.
- Do all maths in the API's `src/domain/`, with tests. The app only displays results.

**Time**
- All timestamps are `timestamptz`, stored and transferred in UTC. Convert to `Asia/Amman` (or the user's zone) only for display.
- Readings carry two times: `measured_at` (when the sensor measured) and `received_at` (when the server got it). Buffered readings are sent late; never treat arrival time as measurement time.
- The device doesn't need a real clock: it sends each reading's age in seconds, and the server computes `measured_at = received_at − age`.

**Raw data is kept**
- Store the raw sensor value (`distance_mm`) plus the tank calibration it was converted with. Calibration can change later; raw data lets us recompute history.
- Never update or delete readings to "fix" them. Corrections are new data or a new calibration version.

**Readings at scale**
- `readings` is partitioned by month (PostgreSQL declarative partitioning) and indexed on `(device_id, measured_at)`.
- History charts read from rollup tables (`readings_hourly`, `readings_daily`), never from raw readings beyond the last ~48 hours.
- Each reading is idempotent: the unique key `(device_id, sequence_number)` means retries never create duplicates.

**Migrations**
- Every schema change is a migration file in the repo. Never edit a migration that has run in production; write a new one.
- Migrations must be safe on a live database: add columns as nullable or with defaults, backfill in batches, then add constraints.
- Destructive changes (drop column/table) happen in a separate release, after the code stops using them.

**Multi-tenancy**
- Every user-owned row links to an `account`. Every query that reads or changes user data is scoped by the caller's account in the repository layer, not in controllers.
- Every endpoint that takes an ID has a test proving another account can't read or change it.

## 6. API (api repo)

**Structure**
- One NestJS module per domain area: `accounts`, `auth`, `devices`, `tanks`, `groups`, `readings`, `fill-events`, `notifications`.
- Controllers are thin: validate input, call one service method, return the response. No business logic in controllers.
- Services hold use-case logic and call repositories. Domain rules come from `src/domain/`.
- Repositories are the only code that touches Drizzle/SQL.

**HTTP**
- All routes under `/v1`. Breaking changes mean `/v2`; old versions keep working until no device or app uses them. Sold sensors can't be updated quickly, so the device endpoints stay backward compatible for years.
- Errors use the Problem Details format (RFC 9457): `type`, `title`, `status`, `detail`, plus a request ID.
- List endpoints use cursor pagination, never unbounded results.
- Validate every request body, query and param with its zod schema. Reject unknown fields. Every endpoint is documented in the generated OpenAPI spec with its request, responses and error cases.

**Device endpoint**
- `POST /v1/devices/readings` accepts a batch of buffered readings in one request, so a device that was offline sends everything in one wake-up.
- Keep the request small and the response fast. The device's radio is on the whole time it waits, and that drains the batteries.
- The response tells the device its next wake interval, so the server can wake it more often while water is flowing, without a firmware update.
- Heavy work (rollups, fill detection follow-ups, notifications) goes to a pg-boss job, not the request.

**Auth and security**
- Devices: each device has a unique secret set at manufacturing. Store only a hash. Authenticate every request; rate-limit per device.
- Device claiming: a QR code on the device holds its ID and a one-time claim code. Claiming links the device to an account.
- Users: short-lived access tokens plus rotating refresh tokens. Passwords hashed with argon2id.
- Never log secrets, tokens, passwords or full personal data.
- Rate-limit login and other public endpoints.

**Configuration**
- All config comes from environment variables, validated with zod at startup. The app refuses to start with missing or invalid config.
- No secrets in the repo. `.env.example` lists every variable with a comment.

**Logging and health**
- Structured JSON logs (pino) with a request ID on every line.
- `GET /health` (process up) and `GET /ready` (database reachable) for Docker and monitoring.

## 7. App (app repo)

- Expo Router for navigation. Route files in `src/app/` stay thin; each feature folder in `src/features/` holds its screens, components and hooks.
- Server data goes through TanStack Query only. No copying server data into a global store.
- All API calls go through the generated client in `src/api/`. Never call `fetch` directly for the API, and never edit generated files.
- **Arabic and English from day one.** No hard-coded user-facing strings; everything goes through i18n. Layouts must work right-to-left: use `start`/`end`, not `left`/`right`.
- Display units consistently: litres and percent for users, never raw millimetres.
- Every screen handles loading, empty, error and offline states. Offline shows the last known levels with their age ("updated 20 min ago").
- Accessibility: labels on interactive elements, readable contrast, text that scales.
- Native only. Don't add web-specific code or `react-native-web` workarounds. Release Android first, then iOS; anything platform-specific must be handled on both.
- Day-to-day UI work: run the app in **Expo Go on the developer's iPhone**. Keep the app runnable in Expo Go for as long as possible: before adding a package, check it works in Expo Go, and say so if it doesn't.
- Android checks and push notifications: an Expo development build in the Android emulator (Android Studio on Windows, a system image that includes Google Play). Push notifications don't work in Expo Go, and an iPhone development build needs the paid Apple Developer Program, so push is tested on Android first.
- Before every release, test on at least one real Android phone, including a Xiaomi or similar brand with aggressive battery saving, since that is where alerts are most likely to be delayed.

**Push notifications** (the "water has arrived" alert is a core feature; treat delivery as critical)
- Use `expo-notifications` with the Expo Push Service, which delivers through Firebase Cloud Messaging on Android and APNs on iOS.
- Ask for notification permission at a moment that makes sense (after the user adds their first tank), not on first launch. If permission is denied, show a clear in-app banner explaining what they'll miss and how to turn it on.
- Alerts are visible notifications sent at high priority. Never rely on silent/data-only messages for alerts; phones delay or drop them.
- Android notification channels, one per alert type: "Water arriving", "Tank full / water stopped", "Low battery", "Device offline". Users can mute one without losing the others. Channel IDs are constants and never renamed once released.
- Push tokens: register on every app start and after login, store per device-install on the server (one user can have several phones), and delete a token when the Expo receipt reports `DeviceNotRegistered`.
- Server side: send pushes from a pg-boss job, never inside the request. Check Expo push receipts, retry temporary failures with backoff, and log permanent failures.
- Every notification also appears in an in-app alerts list, so nothing is lost if a push is late or missed.
- Settings include a short guide for phones with aggressive battery savers (Xiaomi, Huawei, Oppo and similar) on allowing background notifications for the app.
- Notification text is in the user's chosen language (Arabic or English).

## 8. Firmware (firmware repo)

**Battery first.** Every millisecond awake costs battery life. Measure, send, sleep.

- All tunable values (pins, sample counts, timeouts, intervals) live in one config header, each with its unit and the reason for its value.
- Every wait has a timeout: Wi-Fi connect, HTTP request, sensor echo. A missing sensor or dead router must never keep the device awake.
- Take several pings per reading and keep the median (see the HC-SR04 guide in the project for why).
- Power the sensor through the MOSFET only while measuring.
- Keep unsent readings in RTC memory, in a ring buffer with sequence numbers, and send them in the next successful batch. An outage must not lose data.
- Report battery voltage, Wi-Fi signal strength and firmware version with each batch.
- Over-the-air updates: signed images, verified before boot, with automatic rollback if the new firmware fails to report in.
- Firmware versions follow semantic versioning and are recorded per device on the server.
- Use the watchdog so a hang ends in a reboot, not a flat battery.

## 9. Testing

- API `src/domain/`: unit tests for every rule (volume maths for each tank shape, fill start/stop detection, thresholds, edge cases like noise and missing readings). Aim for near-complete coverage here.
- API: integration tests against a real PostgreSQL in Docker, not mocks. Cover each endpoint's success, validation failure, auth failure and cross-account access.
- Contract: API tests check every response against its schema, and CI fails on breaking changes to the OpenAPI spec.
- App: tests for hooks and logic; a few end-to-end flows for the main paths (claim device, view group, receive alert).
- Firmware: unit-test the pure logic (median, buffer, level maths) on the host machine.
- A bug fix comes with a test that fails without the fix.

## 10. Git, CI and releases

- The default branch is always deployable. Work happens on short-lived branches merged by pull request.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
- **Git rules for Claude:** pull the default branch before starting work; create a branch per task (`feat/...`, `fix/...`, `chore/...`); commit in small, meaningful steps; push the branch to `origin`; open a pull request (with `gh pr create` if the GitHub CLI is installed, otherwise give the compare link). Never push directly to the default branch, never force-push, never rewrite history that has been pushed, never commit secrets or `.env` files. The developer reviews and merges.
- Each repo has its own CI on every PR: install, lint, type-check, test, build. Nothing merges red. The api CI also runs the OpenAPI breaking-change check; the app CI checks the generated client is up to date with the spec it was built from.
- Shared config (TypeScript, ESLint, Prettier settings) is kept identical across the app and api repos.
- Docker images build for `linux/arm64`, multi-stage, run as a non-root user, with pinned base image versions.
- Each release is tagged; the deploy script runs migrations before starting the new API version.

## 11. Operations

- Docker Compose services: `caddy`, `api`, `worker` (pg-boss jobs), `postgres`. Each has a health check and `restart: unless-stopped`.
- Postgres data lives on a named volume. Postgres is never exposed to the internet; only Caddy's ports 80/443 are open.
- **Backups:** nightly `pg_dump`, compressed and encrypted, copied to storage outside Oracle. Keep 7 daily, 4 weekly and 12 monthly copies. Test a full restore at least once a month; a backup that has never been restored doesn't count.
- An external uptime check calls `/ready` and alerts us when it fails.
- Logs rotate so the disk never fills.
- The server must be rebuildable from the repo plus a backup in under an hour on any host (the fallback plan). Nothing important is configured by hand on the server without being written down in `infra/`.

## 12. Documentation

- Record each significant decision as an ADR in `docs/adr/`: context, decision, consequences, date.
- Each repo has a short README: what it is, how to run it, how to test it.
- Keep this file current. When the code and this file disagree, fix one of them in the same PR.

## 13. Working rules for Claude

- Read this file, `docs/PROJECT_CONTEXT.md`, `docs/ROADMAP.md` and the relevant code before changing anything. Follow the patterns already in the repo.
- You may read the other repo (its local path is in `docs/PROJECT_CONTEXT.md`) to check how it works, but only change files in the repo you were opened in. If the other repo needs a change, say what and why.
- Make the smallest change that solves the problem properly. Don't refactor unrelated code in the same change.
- Write or update tests with every change, and run lint, type-check and tests before saying a task is done.
- Never change a published API contract, a migration that has run, or the device protocol without saying so explicitly and explaining the compatibility plan.
- Ask before adding a dependency, changing a tech decision from section 3, or doing anything destructive (dropping data, force-pushing, deleting files outside the task).
- When something is uncertain (hardware behaviour, a limit, a price), say so and say how to check it. Don't guess silently.
- Keep user-facing text in both Arabic and English.
