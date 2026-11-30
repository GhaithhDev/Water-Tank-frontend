# Project context — Water Tank Monitoring app

Read this together with `CLAUDE.md` (the coding rules). This file explains what we are building and what has already been decided, so you don't have to re-decide it.

## 1. The business

- A water tank level monitor for homes in Jordan, where mains water arrives on a schedule (often once or twice a week) and families store it in rooftop and ground tanks.
- Each sensor sits on top of a tank, measures the distance to the water every 15–30 minutes and sends it over the home Wi-Fi.
- Users see how full each tank is, how many litres they have, how long it will last, and get a push alert the moment mains water starts arriving.
- Pricing target: about 35 JD for a 2-sensor kit, 15 JD per extra sensor. Competitors cost 55–150 JD per tank.
- This is a commercial product meant to run for years. Build it properly, not as a demo.

## 2. Decisions already made

| Topic | Decision |
|---|---|
| Repos | Three separate repos: **app** (this one), **api**, **firmware** |
| App | React Native with Expo, TypeScript, Expo Router, TanStack Query |
| Platforms | Native Android first (Google Play), iOS later. **No web build, no PWA.** |
| Languages | Arabic and English from day one, full right-to-left support |
| Backend | NestJS + PostgreSQL on one Oracle Cloud server (Docker Compose, Caddy for HTTPS) |
| API contract | The API publishes an OpenAPI spec; this app generates its typed client from it with orval. No hand-written API types. |
| Push | `expo-notifications` + Expo Push Service (FCM on Android, APNs on iOS) |
| Login | Email + password; password reset by an emailed 6-digit code (ADR 0005) |
| Sharing | The household owner shares an invite code; members see every tank (ADR 0005) |
| Maths | All level/volume/estimate maths happens in the API. The app only displays values. |

## 3. Current state

- **The API does not exist yet.** Build the app against a mock data layer first (see section 7), shaped like the planned API, so screens can be built and reviewed now and switched to the generated client later with minimal change.
- Hardware prototypes (6 units) arrive around mid-to-late December 2026.

## 4. Domain concepts

- **Account** — a household. Owns devices, tanks and groups. Several users can share an account ("Tank sharing" in Settings).
- **Device** — one sensor. Has a serial/ID, firmware version, battery voltage, Wi-Fi signal, last-seen time, online/offline status.
- **Tank** — a physical tank with a name ("Rooftop Tank"), shape and dimensions, capacity in litres, and one device attached. Shows level %, volume in litres, status.
- **Group** — a set of tanks at one place ("My house": rooftop + ground + garden). The "water has arrived" alert is detected per group: if the group's total water rises, mains water is arriving.
- **Reading** — one measurement (level %, litres, time). History charts use hourly/daily summaries from the API.
- **Fill event** — water started arriving / stopped, with start time, end time and litres added. Used for "Fills this month" and "Expected next water arrival".
- **Alert / notification** — water arrived, water stopped / tank full, low water, low battery, device offline. Every alert is also kept in the in-app notifications list.

**Tank status levels (confirmed 2026-11-30, ADR 0005):** Good ≥ 50%, Medium 20–49%, Low < 20%. Colours: green, orange, red. Keep the thresholds in one constant; they may become per-tank settings later.

## 5. Screens (see `docs/design/screens.png`)

The design is a reference for layout, style and content, not a pixel-perfect spec. Where it shows Arabic and English together on every label, the app shows **one language at a time**, the one chosen in Settings.

1. **Onboarding** — carousel ("Monitor your water tank from anywhere"), page dots, Next button.
2. **Home** — greeting with user name, current tank/group name, language switch, notifications bell with unread badge. Large tank visual with a circular percentage ring ("Current water level 72%"). Two cards: estimated days remaining ("About 3 days") and current volume ("1,440 litres"). Status banner ("Tank is healthy"). "Latest updates" list with "View all". Bottom tabs: Home, Stats, Notifications, Settings.
3. **Notifications** — list of alerts with icon, title, short text, relative time and a "New" badge; delete action in the header.
4. **Statistics** — 24 hours / Week / Month switch, line chart of level % over time, cards for average daily consumption ("800 L daily average") and fills this month ("4 times"), and "Expected next water arrival: Tuesday".
5. **My Tanks** — list of tanks with a small tank image, name, level %, status label and coloured progress bar; "+" in the header and an "Add new tank" button.
6. **Settings** — app language, notification settings, tank sharing, device status (Connected), help and support.
7. **Alert modal** — "Water is running low! Water level is 15%" with a "Got it" button.

**Missing from the design, needed for a real product:**
- Sign up / log in / forgot password.
- **Groups:** a group switcher on Home, and group headers in My Tanks.
- **Add tank flow:** scan the QR code on the sensor (device ID + claim code) → name the tank → choose shape and enter dimensions/capacity → connect the sensor to home Wi-Fi (the sensor opens its own Wi-Fi setup page; the app guides the user through it) → confirm the first reading arrives.
- Tank detail screen (level, history chart, device battery/signal/last seen, edit tank, remove tank).
- Notification settings per alert type (matching the Android notification channels).
- Empty, loading, error and offline states for every screen; "updated 20 min ago" when data is stale.
- A guide for phones with aggressive battery savers (Xiaomi, Huawei, Oppo) so alerts arrive.

**Design notes:**
- The large tank picture on Home must be a drawn component (SVG), not a photo, so it can show the real level, animate and mirror correctly in RTL. The rooftop/city background can be a static image.
- "About 3 days" and "Expected: Tuesday" depend on history. Hide those cards until the API returns a value; never show a made-up estimate.
- Style: dark navy gradient background, glass-like cards with subtle borders, bright blue accent, green/orange/red status colours. Put all colours, spacing, radii and type sizes in theme tokens.
- Font: choose one family that covers both Arabic and Latin well (for example IBM Plex Sans Arabic, Cairo or Tajawal), loaded with `expo-font`.

## 6. App requirements recap

- One language at a time, switchable in Settings. **Arabic is the main and default language:** the app opens in Arabic on first launch, whatever the phone's language, and stays in Arabic until the user switches to English. Arabic switches the whole layout to RTL (React Native needs an app reload when the direction changes; handle that cleanly).
- Numbers: decide and keep consistent whether Arabic text uses Western digits (72%) or Arabic-Indic digits (٧٢٪). The design uses Western digits; keep that unless told otherwise.
- Times shown in the user's time zone (Asia/Amman by default), relative where it helps ("5 min ago").
- Tokens stored with `expo-secure-store`, never in plain storage.
- Testing devices: the developer has an iPhone and a Windows PC (no Mac, no Android phone yet). Day-to-day UI testing runs in **Expo Go on the iPhone**, so keep the app Expo Go-compatible as long as possible. Android-specific checks run in the Android emulator (Google Play system image).
- Push notifications need a development build (Expo Go doesn't support them). Test push in an Android emulator development build first; an iPhone development build needs the paid Apple Developer Program ($99/year), which waits until the iOS launch.
- Before release, test on a real Android phone (ideally a Xiaomi or similar with aggressive battery saving) for push delivery and battery-saver behaviour.

## 7. Working without the API (temporary)

Until the API exists:
- Put mock data and mock fetchers in `src/api/mock/`, clearly marked temporary.
- Feature hooks (`useTanks`, `useTank`, `useGroupStats`, `useNotifications`…) call these through TanStack Query, so swapping to the generated client later only changes the hook internals, not the screens.
- Mock data should be realistic: three tanks (Rooftop 72% good, Ground 35% medium, Garden 12% low), a 24-hour level history with a fill event, a few notifications of each type.
- Write down every endpoint and field the screens need in `docs/api-needs.md`. That file becomes the input for designing the real API.

## 8. Not decided yet (ask before choosing)

- Chart library (for example victory-native, or hand-drawn with `react-native-svg`).
- i18n library (for example i18next + react-i18next with expo-localization).
- Animation library (Reanimated is the usual choice with Expo).
- App name, brand colours and logo (the design is a starting point).

Propose a choice with a short reason, record it as an ADR in `docs/adr/`, then proceed.

## 9. Related repos

| Repo | Local folder | GitHub | Default branch |
|---|---|---|---|
| **app** (this one) | `C:\Users\GhaithMain\MobileDevelopment\WaterTank frontend` | https://github.com/GhaithhDev/Water-Tank-frontend | `main` |
| **api** | `C:\Users\GhaithMain\MobileDevelopment\WaterTank backend` | https://github.com/GhaithhDev/Water-Tank-backend | `master` |

- The api folder is added to Claude Code's allowed directories in `.claude/settings.local.json`, so you can read it. **Read it, don't change it** — changes to the API are made in a session opened on the api repo.
- What the app sends to the api repo: `docs/api-needs.md` (this repo). The backend builds its app endpoints from it.
- What the api repo sends back: its generated OpenAPI spec at `openapi/openapi.json` (api repo). From milestone 5, orval generates `src/api/` from that file.
- The roadmap (`docs/ROADMAP.md`) is the same file in both repos. When you change a milestone's status here, say so, so it can be updated in the api repo too.

## 10. Git and GitHub

- `origin` is `https://github.com/GhaithhDev/Water-Tank-frontend.git`, default branch `main`. Git on this PC is already signed in to GitHub, so pull and push work.
- Follow the git rules in `CLAUDE.md` section 10: a branch per task, small Conventional Commits, push the branch, open a pull request. Never push to `main` directly and never force-push. The developer merges.
- `.claude/settings.json` (committed) pre-approves common git, pnpm and GitHub CLI commands and blocks force-pushes and hard resets. `.claude/settings.local.json` (not committed) holds this PC's folder paths.
