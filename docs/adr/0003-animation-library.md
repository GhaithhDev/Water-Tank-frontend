# ADR 0003 — Reanimated for animation

- **Status:** accepted
- **Date:** 2026-11-28

## Context

The design calls for animated elements: the water level rising in the drawn tank, the percentage ring filling, onboarding page transitions and small feedback on presses. Animations must stay smooth on mid-range Android phones and must work in Expo Go.

Options considered:

1. **React Native's built-in `Animated` API** — no dependency, but most animations run through JavaScript, and animating SVG properties (the ring and the water surface) does not use the native driver, so they stutter when the JavaScript thread is busy.
2. **react-native-reanimated** — animations run as "worklets" on the UI thread; works with `react-native-svg` through animated props; the standard choice for Expo, pinned by each Expo SDK and included in Expo Go.
3. **Moti or similar wrappers** — built on Reanimated; another layer we don't need yet.

## Decision

Use `react-native-reanimated` 4 (and its required companion `react-native-worklets`) at the versions pinned by Expo SDK 58. Expo's Babel preset configures the worklets plugin automatically, so no Babel config file is needed.

## Consequences

- Smooth UI-thread animation for SVG and layout, on Android and iOS.
- Animation durations and easing live in theme tokens, not inside components.
- Reanimated is a native module tied to the Expo SDK version: it upgrades together with Expo (`npx expo install --fix`), never on its own.
- Reanimated respects the phone's "reduce motion" setting; screens must still look right with animations off.
