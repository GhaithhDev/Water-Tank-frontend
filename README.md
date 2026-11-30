# Water Tank Monitoring — mobile app

React Native (Expo) app for monitoring home water tanks: levels, history, and alerts when mains water arrives. Android first, then iOS. Arabic and English.

- Coding rules: [`CLAUDE.md`](CLAUDE.md)
- What we're building and what's decided: [`docs/PROJECT_CONTEXT.md`](docs/PROJECT_CONTEXT.md)
- Screen designs: [`docs/design/screens.png`](docs/design/screens.png)
- Milestones for the whole product: [`docs/ROADMAP.md`](docs/ROADMAP.md)
- Decisions (ADRs): [`docs/adr/`](docs/adr/)
- Backend repo: https://github.com/GhaithhDev/Water-Tank-backend

## Tech in one line

Expo SDK 58 (React Native 0.88), TypeScript (strict), Expo Router, TanStack Query, i18next, react-native-svg, Reanimated, pnpm. Everything runs in **Expo Go**; push notifications (milestone 6) will need a development build.

## Project layout

```
src/
  app/          Expo Router routes: one-line files that point at a feature's screen
  features/     One folder per feature: screens, components and TanStack Query hooks
                (home, tanks, groups, alerts, stats, settings, onboarding, account,
                and startup for app-wide providers and first-launch work)
  components/   Shared UI components (no feature logic)
  api/          API client (mock data in src/api/mock/ until the API exists)
  i18n/         Translations (ar, en) and RTL helpers
  theme/        Colours, spacing, typography tokens
  lib/          Small shared utilities
docs/adr/       Architecture decision records
```

Tests sit next to the file they test (`thing.ts` → `thing.test.ts`). Never put a test inside `src/app/`: Expo Router treats every file there as a screen, which is why route files only re-export a screen from `src/features/`.

## Mock data (until the API exists)

The app runs on fake data from `src/api/mock/` (a household with three tanks: Rooftop 72%, Ground 35%, Garden 12%). Feature hooks such as `useTanks()` read it through TanStack Query, so milestone 5 swaps in the real API without touching the screens.

To see the loading, empty and error states, start the app with a mock scenario:

```powershell
$env:EXPO_PUBLIC_MOCK_SCENARIO = 'slow'; pnpm start --clear
```

Scenarios: `normal` (default), `slow` (4-second responses), `empty` (a new account with no tanks), `error` (every request fails). `--clear` makes Metro pick up the changed variable. To go back, close that terminal or run `Remove-Item Env:EXPO_PUBLIC_MOCK_SCENARIO`, then `pnpm start --clear`.

Fetched data is saved on the phone for offline use, so after switching scenarios a screen may still show the data from the previous run until it refetches (in `error`, it keeps showing it: that's the intended offline behaviour).

Test values for trying the flows (all in `src/api/mock/`, none of them real):

- **Log in:** `ahmad@example.com` (household owner) or `sara@example.com` (member), with the password in `MOCK_PASSWORD` in `mock-auth-api.ts`. Signing up makes a new, empty account.
- **Forgot password:** the code is `MOCK_PASSWORD_RESET_CODE` in `mock-auth-api.ts`; no email is sent.
- **Add a tank:** type a sensor ID and code from `MOCK_UNCLAIMED_DEVICES` in `mock-data.ts` ("Type the code instead"). The first reading arrives about 8 seconds after the tank is added.
- **Join a household:** sign up as a new user, then enter `MOCK_JOINABLE_INVITE_CODE` from `mock-household-api.ts`.

## Language and right-to-left

Arabic is the main language: the app opens in Arabic on first launch, whatever the phone's language, and remembers the user's choice once they switch. Switching between Arabic and English reloads the app, because React Native only changes layout direction on a reload. Use `start`/`end` in styles, never `left`/`right`, and `DirectionalIcon` for arrows and chevrons so they flip in Arabic.

**Expo Go limit:** Expo Go resets right-to-left settings whenever it opens a project, so switching language in Expo Go may leave Arabic laid out left-to-right (the app logs a yellow warning when this happens). This is [documented by Expo](https://docs.expo.dev/guides/localization/) and doesn't affect real builds. Right-to-left behaviour must be checked in a [development build](#development-builds-not-set-up-yet); the Arabic text itself can still be reviewed in Expo Go.

Text goes through `AppText`, which sets `textAlign: 'left'`: React Native treats that as the start edge, so it becomes right-aligned in Arabic.

## One-time setup (Windows)

1. Install **Node.js 24 LTS** from https://nodejs.org (check: `node -v` prints `v24.x`).
2. Install **pnpm**: `npm install -g pnpm` (check: `pnpm -v` prints `12.x`).
3. Install **Git** and clone the repo, then install the packages:

```powershell
git clone https://github.com/GhaithhDev/Water-Tank-frontend.git
```

```powershell
cd Water-Tank-frontend
```

```powershell
pnpm install
```

## Run on your iPhone with Expo Go

1. On the iPhone, install **Expo Go** from the App Store, or update it if you already have it. Open Expo Go → **Settings**: it must list **SDK 58** as supported. Expo Go runs only the newest SDK, so after an Expo Go update the project may need an SDK upgrade.
2. Connect the iPhone and the PC to the **same Wi-Fi network**.
3. In the project folder on the PC, start the development server:

```powershell
pnpm start
```

4. The first time, Windows Firewall asks whether to allow **Node.js** on networks: allow it on **Private networks**. (If you dismissed it, open *Windows Security → Firewall & network protection → Allow an app through firewall* and tick *Private* for Node.js.) Your home Wi-Fi must be set to the *Private* network profile in Windows settings.
5. A QR code appears in the terminal. Open the iPhone's **Camera** app, point it at the QR code and tap the banner that appears. The app opens in Expo Go.
6. Edit a file and save: the app on the phone updates within a second or two. Shake the phone to open the developer menu (reload, performance monitor).

**If the phone can't connect** (spinner, then "Could not connect to development server"): some routers block devices from talking to each other (guest networks, "AP isolation"). Use a tunnel instead, which works over the internet:

```powershell
pnpm start --tunnel
```

The first time, Expo asks to install `@expo/ngrok`; answer yes.

## Run in the Android emulator

### 1. Install Android Studio (once)

1. Download **Android Studio** from https://developer.android.com/studio and run the installer with the default options (or run `winget install Google.AndroidStudio`).
2. Open Android Studio. The setup wizard downloads the **Android SDK**; choose *Standard* and accept the licences. The SDK goes to `%LOCALAPPDATA%\Android\Sdk`.
3. Turn on hardware acceleration so the emulator runs at a usable speed: press Start, type **Turn Windows features on or off**, tick **Windows Hypervisor Platform**, click OK and restart the PC. (Skip this if Android Studio says acceleration is already working.)

### 2. Tell Expo where the SDK is (once)

Expo needs the `ANDROID_HOME` variable and the `adb` tool on the PATH. Run these two commands in PowerShell, then **close and reopen** your terminals (and the Claude app or VS Code, so they see the change):

```powershell
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
```

```powershell
[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path', 'User') + ";$env:LOCALAPPDATA\Android\Sdk\platform-tools", 'User')
```

Check it worked in a new terminal: `adb --version` prints a version.

### 3. Create an emulator with Google Play (once)

1. In Android Studio's welcome screen, open **More Actions → Virtual Device Manager** (inside a project: *View → Tool Windows → Device Manager*).
2. Click **+** (*Create Virtual Device*).
3. Choose the **Phone** category and a device **with the Google Play icon** in the *Play Store* column, for example **Pixel 8**. Click *Next*.
4. Choose a system image for a recent Android version whose name says **Google Play** (for example *API 36, Google Play, x86_64*). Click the download icon next to it if needed, wait for it to finish, then click *Next*.

   A Google Play image is needed later for push notifications, which use Google Play services.

5. Keep the defaults and click **Finish**.

### 4. Run the app

1. In the Device Manager, click the ▶ button next to your emulator and wait until the Android home screen appears.
2. In the project folder:

```powershell
pnpm android
```

   Expo installs **Expo Go** inside the emulator the first time and opens the app. (If `pnpm start` is already running, press `a` in its terminal instead.)

3. To reload, press `r` in the terminal. To open the developer menu in the emulator, press `Ctrl+M`.

You can also start the emulator without Android Studio (use your emulator's name; `emulator -list-avds` lists them):

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_8_API_37
```

## Development builds (not set up yet)

Expo Go can't be trusted for **right-to-left layout** (it resets the direction setting) and doesn't support **push notifications**, so both need a development build: our own app, built from this repo and installed in the emulator. It isn't set up yet.

What we learned trying it on Windows: the native build compiles C++ code (for Reanimated) into folders whose paths contain the project path twice, and the build tool bundled with the Android SDK (ninja 1.10) can't handle paths over 260 characters, even with Windows long paths enabled. A local build therefore needs the project in a **short folder** such as `C:\dev\watertank-app`. Building in Expo's cloud (EAS Build) avoids the problem.

## Scripts

| Command | What it does |
|---|---|
| `pnpm start` | Start the development server (QR code for Expo Go) |
| `pnpm android` | Start it and open the app in Expo Go in a running Android emulator |
| `pnpm lint` | ESLint (code rules) and Prettier (formatting) checks |
| `pnpm format` | Fix formatting with Prettier |
| `pnpm typecheck` | TypeScript type-check |
| `pnpm test` | Run the tests (Jest with `jest-expo`) |

CI runs `lint`, `typecheck` and `test` on every pull request (`.github/workflows/ci.yml`). Run the same three locally before pushing.

## Adding a dependency

Install native packages with `npx expo install <package>`, which picks the version that matches our Expo SDK. Plain JavaScript packages can use `pnpm add <package>`. Before adding anything, check that it works in Expo Go, and record what it does, why, and its licence in the pull request (CLAUDE.md §3).
