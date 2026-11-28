# ADR 0004 — Jest (jest-expo) for app tests

- **Status:** accepted
- **Date:** 2026-11-28

## Context

CLAUDE.md §3 chose Vitest for unit tests across the project. The app needs tests for hooks, logic and a few components (CLAUDE.md §9). React Native publishes untranspiled Flow source and relies on native modules, so tests need a transform for React Native's code and mocks for every native module the app uses (fonts, secure storage, localization, SVG, Reanimated).

Options considered:

1. **Vitest** — fast and already used by the api repo. For React Native it needs community plugins to strip Flow types, plus hand-written mocks for each Expo native module. That setup is not supported by Expo and tends to break on SDK upgrades.
2. **Jest with the `jest-expo` preset** — Expo's supported test setup. It transforms React Native, mocks the Expo native modules, and is versioned with the Expo SDK. React Native Testing Library is built for it.

## Decision

The app uses Jest with the `jest-expo` preset (version pinned by Expo SDK 58) and `@testing-library/react-native`. Tests import `describe`, `it`, `expect` and `jest` from `@jest/globals` instead of relying on global types.

The api repo keeps Vitest. CLAUDE.md §3 is updated to say "Vitest (api), jest-expo (app)". The same edit must be made to the api repo's copy of CLAUDE.md.

## Consequences

- Testing works out of the box with Expo and stays in step with SDK upgrades.
- The app and api use different test runners. Their APIs (`describe`, `it`, `expect`, mocks) are nearly identical, so moving between repos costs little.
- Test files live outside `src/app/`, because Expo Router treats every file there as a route.
