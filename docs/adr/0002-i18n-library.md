# ADR 0002 — i18next and react-i18next for translations

- **Status:** accepted
- **Date:** 2026-11-28

## Context

The app ships in Arabic and English from day one, one language at a time, switchable in Settings, defaulting to the phone's language (`docs/PROJECT_CONTEXT.md` §6). Arabic switches the whole layout to right-to-left. Text needs interpolation ("Water level is {{percent}}%") and plurals; Arabic has six plural forms (zero, one, two, few, many, other). Push notification text will be translated on the server, so the translation format should be one the API can also read.

Options considered:

1. **i18next + react-i18next** — the most widely used JavaScript i18n library. Handles plurals through `Intl.PluralRules`, interpolation, namespaces, and type-safe keys in TypeScript. JSON resource files.
2. **expo-localization + a small custom lookup** — no dependency, but we would re-implement plurals, interpolation and missing-key handling.
3. **react-intl (FormatJS)** — ICU message format, also solid; heavier, and less common in Expo projects.

## Decision

Use `i18next` with `react-i18next` for translations, and `expo-localization` to read the phone's language and right-to-left setting on first start. Translations live in `src/i18n/` as one JSON file per language, with TypeScript checking that every key used exists. An ESLint rule (`eslint-plugin-i18next`) fails the build on hard-coded text in JSX.

The chosen language is saved on the phone. Switching between a left-to-right and a right-to-left language calls React Native's `I18nManager.forceRTL` and reloads the app, because React Native only applies a direction change after a reload.

Numbers use Western digits in both languages (as in the design) until decided otherwise.

## Consequences

- Plurals and interpolation work correctly in Arabic without custom code.
- Missing translations show up in development and are caught by type-checking.
- The API can use the same JSON format and i18next on the server for notification text if we want one format everywhere.
- Changing direction needs an app reload; the language switch must explain this or do it smoothly.
- If Hermes's built-in `Intl.PluralRules` support turns out to be incomplete on a platform, add the `intl-pluralrules` polyfill (an extra dependency; ask first).
