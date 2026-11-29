# ADR 0002 — i18next and react-i18next for translations

- **Status:** accepted
- **Date:** 2026-11-28

## Context

The app ships in Arabic and English from day one, one language at a time, switchable in Settings, with Arabic as the default (`docs/PROJECT_CONTEXT.md` §6). Arabic switches the whole layout to right-to-left. Text needs interpolation ("Water level is {{percent}}%") and plurals; Arabic has six plural forms (zero, one, two, few, many, other). Push notification text will be translated on the server, so the translation format should be one the API can also read.

Options considered:

1. **i18next + react-i18next** — the most widely used JavaScript i18n library. Handles plurals through `Intl.PluralRules`, interpolation, namespaces, and type-safe keys in TypeScript. JSON resource files.
2. **expo-localization + a small custom lookup** — no dependency, but we would re-implement plurals, interpolation and missing-key handling.
3. **react-intl (FormatJS)** — ICU message format, also solid; heavier, and less common in Expo projects.

## Decision

Use `i18next` with `react-i18next` for translations. The app starts in Arabic unless the user has chosen English; the phone's language is not used (see the update below). Translations live in `src/i18n/` as one JSON file per language, with TypeScript checking that every key used exists. An ESLint rule (`eslint-plugin-i18next`) fails the build on hard-coded text in JSX.

The chosen language is saved on the phone. Switching between a left-to-right and a right-to-left language calls React Native's `I18nManager.forceRTL` and reloads the app, because React Native only applies a direction change after a reload.

Numbers use Western digits in both languages (as in the design) until decided otherwise.

## Consequences

- Plurals and interpolation work correctly in Arabic without custom code.
- Missing translations show up in development and are caught by type-checking.
- The API can use the same JSON format and i18next on the server for notification text if we want one format everywhere.
- Changing direction needs an app reload; the language switch must explain this or do it smoothly.
- Hermes (the app's JavaScript engine) has no `Intl.PluralRules`, so every count used the "other" form on phones ("3 يوم", "1 days"). The app loads the `intl-pluralrules` polyfill (ISC licence, no dependencies, approved 2026-11-29) before i18next; it installs itself only where `Intl.PluralRules` is missing or incomplete. `src/i18n/plurals.test.ts` removes `Intl.PluralRules` to check this.

## Update — 2026-11-29

Arabic is the product's main and default language. The app no longer picks its first language from the phone: it opens in Arabic until the user switches to English, and Arabic is also the fallback for a missing translation. `expo-localization` stays installed for its config plugin (right-to-left support in native builds) and for reading the phone's time zone later.
