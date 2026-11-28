# ADR 0001 — Charts drawn with react-native-svg

- **Status:** accepted
- **Date:** 2026-11-28

## Context

The Statistics screen shows one chart: water level (%) over 24 hours, a week or a month, as a line with a filled area, a 0/50/100% axis and time labels. Milestone 3 adds the same chart on the tank detail screen. The Home screen also needs a drawn tank with a level ring, which must be SVG so it can show the real level, animate and mirror in right-to-left layouts (`docs/PROJECT_CONTEXT.md` §5).

The app must keep running in Expo Go (CLAUDE.md §7).

Options considered:

1. **victory-native (XL)** — a full chart library built on `@shopify/react-native-skia`, Reanimated and Gesture Handler. All three run in Expo Go. It brings Skia (a large native graphics engine) and its own rendering model for one simple chart type, and its axis layout assumes left-to-right.
2. **react-native-gifted-charts / other SVG chart kits** — less widely used, and each brings its own styling system to fight against the design.
3. **Hand-drawn with `react-native-svg`** — we build the line/area path and axes ourselves.

## Decision

Draw charts with `react-native-svg` (the version pinned by Expo SDK 58), in a small shared chart component. The code that turns data points into SVG path strings and axis ticks is a pure function with unit tests.

## Consequences

- One graphics library covers the chart, the tank picture and the level ring.
- We control right-to-left behaviour: time can run right-to-left in Arabic if we decide it should, and labels use logical `start`/`end` placement.
- Fewer dependencies and a smaller app.
- We write and maintain the path and tick code ourselves (about a hundred lines, tested). Features like pinch-zoom or crosshair scrubbing would cost more to build; if we need them, revisit this decision and consider victory-native.
- This is presentation code only: the values plotted come from the API, and the app does no domain maths (CLAUDE.md §2).
