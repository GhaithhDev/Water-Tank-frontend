# ADR 0006 — expo-camera for scanning the sensor's QR code

- **Status:** accepted
- **Date:** 2026-11-30

## Context

Adding a tank starts by scanning the QR code on the sensor, which holds the device ID and a one-time claim code (CLAUDE.md §6). Nothing in the app can use the camera yet. The scanner must work in Expo Go, because day-to-day testing runs there (CLAUDE.md §7).

Options considered:

1. **expo-camera** — Expo's camera module, with built-in QR and barcode scanning (`CameraView` with `barcodeScannerSettings`). Included in Expo Go, versioned with the SDK, MIT licence.
2. **react-native-vision-camera** — faster and more capable, but not in Expo Go, so it would force development builds now.
3. **Manual entry only** — no dependency, but every user would type two codes by hand.

## Decision

Use `expo-camera` (approved by the developer, 2026-11-30), with a "type the code instead" option for damaged labels and for people who don't allow the camera.

- The microphone permission is turned off in the config plugin: the app never records audio.
- The camera is only asked for on the scan step of the add-tank flow, with a short explanation, not at app start.
- Reading the QR payload is one module (`src/features/add-tank/device-claim-code.ts`). The payload format is a proposal until the firmware exists (milestone 7); see `docs/api-needs.md`.

## Consequences

- One new runtime dependency (`expo-camera`, MIT), which brings `barcode-detector` and `zxing-wasm` (both MIT) for its web build only; the app has no web build.
- iOS shows the camera permission text from `app.json`; Android asks for the camera permission at the scan step.
