# Roadmap — Water Tank Monitoring

The whole product, milestone by milestone. The same file lives in the app and api repos; when a milestone's status changes, update both copies.

Each milestone gets its own prompt when the things it depends on are ready. Don't start a milestone early by guessing an open decision: ask instead.

Status: ✅ done · 🟡 in progress · ⬜ not started

| # | Milestone | Repo | Depends on | Status |
|---|---|---|---|---|
| 0 | Project setup | app | — | ✅ |
| 1 | Foundations | app | 0 | ✅ |
| 2 | Main screens on mock data | app | 1 | ✅ |
| 3 | Remaining screens on mock data | app | 2, login method decided | 🟡 |
| 4A | Backend foundations (runs locally) | api | — (can run alongside 0–3) | ⬜ |
| 4B | App endpoints and user auth | api | 4A, `docs/api-needs.md` from 2–3, login method decided | ⬜ |
| 4C | Deploy to Oracle | api | 4B, Oracle account and server | ⬜ |
| 5 | Connect the app to the API | app | 4B (4C for the live server) | ⬜ |
| 6 | Push notifications | app + api | 5 | ⬜ |
| 7 | Real hardware | firmware + api + app | 5, prototypes (Dec 2026) | ⬜ |
| 8 | Android launch | app + api | 6, 7, TRC approval | ⬜ |
| 9 | iOS launch | app | 8, Apple Developer Program | ⬜ |

---

## 0. Project setup (app)
See `docs/KICKOFF.md`. Expo + TypeScript + pnpm, lint/typecheck/test scripts, CI on GitHub Actions, README for running on iPhone (Expo Go) and the Android emulator, ADRs for the open library choices.

**Done when:** a blank app runs on the iPhone and in the emulator, and CI passes.

## 1. Foundations (app)
See `docs/KICKOFF.md`. Theme tokens and font, Arabic/English with RTL, navigation shell (onboarding + four tabs), mock data layer and feature hooks.

**Done when:** you can switch language and the whole app flips direction; every tab opens.

## 2. Main screens on mock data (app)
See `docs/KICKOFF.md`. Home, My Tanks, Statistics, Notifications, Settings and the low-water alert modal, matching the design, with loading, empty, error and offline states. Start `docs/api-needs.md`.

**Done when:** every screen in the design works on mock data in both languages.

## 3. Remaining screens on mock data (app)
- Sign up, log in, forgot password, using the chosen login method.
- Tank groups: group switcher on Home, group headers in My Tanks, create/rename/delete group.
- Tank detail: level, history chart, device battery / signal / last seen, edit and remove tank.
- Add tank flow, as a draft: scan the sensor's QR code → name the tank → shape and dimensions → Wi-Fi setup guide → wait for the first reading. The Wi-Fi step is finalised in milestone 7.
- Notification settings per alert type, and the battery-saver guide for Xiaomi/Huawei/Oppo.
- Tank sharing: invite another person to the household.
- Complete `docs/api-needs.md`.

**Decided (2026-11-30, app ADR 0005):** email + password, password reset by an emailed code, sharing by invite code.

**Done when:** every flow a user needs can be clicked through on mock data, and `docs/api-needs.md` lists every endpoint and field.

## 4A. Backend foundations, running locally (api repo)
Can start now, alongside the app milestones. See the api repo's `docs/KICKOFF.md`.
- Repo setup to `CLAUDE.md`: NestJS, strict TypeScript, pnpm, lint/typecheck/test, CI.
- Local development on Windows: Postgres in Docker, README with setup steps.
- Cross-cutting pieces: validated config, structured logs, Problem Details errors, `/health` and `/ready`, OpenAPI generation from zod with the spec committed, and the CI breaking-change check.
- Database core with migrations: accounts, users, groups, tanks, devices, readings (partitioned by month), hourly/daily rollups, fill events.
- Domain logic with tests: level and volume maths per tank shape, fill start/stop detection.
- Device readings endpoint: device auth, batch upload, duplicate-safe, returns the next wake interval.
- Background jobs with pg-boss: rollups and fill detection.
- A fake-device script that sends realistic readings (including fills), so the whole system can be tested before the hardware arrives.

**Done when:** locally, the fake device's readings are stored, rolled up, and produce fill events, with tests passing and CI green.

## 4B. App endpoints and user auth (api repo)
- User sign up / log in / refresh / log out with the chosen login method; account membership and tank sharing.
- Every endpoint listed in the app's `docs/api-needs.md`, scoped by account, with cross-account access tests.
- Notifications table and in-app alerts list; push token storage (sending comes in milestone 6).
- Days-remaining and next-arrival estimates (only when there's enough history).

**Done when:** every endpoint in `docs/api-needs.md` exists in the OpenAPI spec, with tests, and the app team (the app repo) can generate its client.

## 4C. Deploy to Oracle (api repo)
- Oracle Pay As You Go account and the server, set up as in the project plan (2 OCPU / 12 GB, Always Free only, quotas and a $1 budget alert).
- Docker Compose + Caddy, HTTPS (IP certificate for now), arm64 images, deploy script that runs migrations first.
- Nightly encrypted backup to storage outside Oracle; a tested restore; uptime check on `/ready`.

**Done when:** the API runs on the Oracle server with HTTPS, a backup has been restored successfully, and the fake device reports to the live server.

## 5. Connect the app to the API (app)
- Generate the client from the API's OpenAPI spec with orval.
- Replace the mock layer hook by hook; delete `src/api/mock/` at the end.
- Real login, token storage in secure storage, token refresh, log out.
- Environment config (development / production API URLs).

**Done when:** the app shows the fake device's real data, and no mock code is left.

## 6. Push notifications (app + api)
- `expo-notifications`, Android notification channels, permission request at the right moment, push token registration.
- API: send pushes from a pg-boss job through the Expo Push Service, check receipts, retry, remove dead tokens.
- Firebase project for Android push credentials.
- Test in an Android emulator development build, then on a real Android phone (buy one before this milestone ends).

**Done when:** a fake fill on the server produces a "water is arriving" alert on a real Android phone within a minute, in the right language, including when the app is closed.

## 7. Real hardware (firmware + api + app)
- Firmware repo: measure, send in batches, sleep; buffer unsent readings; battery and signal reporting; Wi-Fi setup portal; OTA updates with rollback.
- Finalise the add-tank flow with the real Wi-Fi setup and QR claiming.
- Install the 6 prototypes on real tanks; tune fill-detection thresholds and wake intervals on real data.
- Measure real battery life and compare it with the estimate.

**Done when:** the prototypes run for at least two weeks on real tanks, alerts are correct, and battery drain matches the estimate.

## 8. Android launch (app + api)
- Crash reporting and basic analytics.
- Privacy policy and terms (the app stores home water data and personal details), account deletion in the app (required by the stores).
- App name, icon, splash screen and store listing in Arabic and English.
- Production build through Expo, internal testing track, then release on Google Play.
- Own domain in the firmware and app; production monitoring and alerting.
- TRC type approval before selling any units.

**Done when:** the app is live on Google Play and the first paying customers' sensors report in.

## 9. iOS launch (app)
- Join the Apple Developer Program ($99/year).
- iOS development build on the iPhone; test push and every screen.
- App Store listing, TestFlight beta, App Store review and release.

**Done when:** the app is live on the App Store.

---

## Open decisions (and when they're needed)

| Decision | Needed by |
|---|---|
| Chart, i18n and animation libraries | Milestone 0 |
| App name, brand colours, logo | Milestone 2 (placeholders until then), final by 8 |
| ~~Login method~~ — decided: email + password (app ADR 0005) | Milestones 3 and 4B |
| Where off-server backups are stored | Milestone 4C |
| ~~Tank status thresholds~~ — decided: Good ≥ 50%, Medium 20–49%, Low < 20% (app ADR 0005) | Milestone 3 |
| Domain name | Milestone 8 (before firmware for sale is flashed) |
| Crash reporting and analytics tools | Milestone 8 |
