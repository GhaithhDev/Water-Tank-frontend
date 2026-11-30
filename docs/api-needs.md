# API needs — what the app's screens use

This is the app's request to the api repo: every endpoint and field the screens use today, with what each value means. The backend designs its `/v1` app endpoints from it (ROADMAP milestone 4B). Milestones 2–3 keep it current; milestone 3 adds login, groups, tank detail, adding a tank, notification settings and sharing.

The app runs on a mock of these endpoints until then (`src/api/mock/`). Its TypeScript shapes are in `src/api/mock/types.ts`; this file is the readable version. Field names are suggestions in the app's style; the API's zod schemas decide the final names, and the app regenerates its client from the OpenAPI spec (milestone 5).

## Conventions the app relies on

- **The API computes, the app displays.** Levels, litres, status (Good / Medium / Low), estimates and fill counts all come from the API. The app does no level or volume maths.
- **Times** are UTC ISO 8601 strings (`2026-11-28T21:15:00.000Z`). The app converts them to Asia/Amman for display.
- **IDs** are opaque strings. The app never parses them.
- **Lists** use cursor pagination: `{ items: [...], nextCursor: string | null }`. Pass `?cursor=` to get the next page; `null` means the last page.
- **Unknown values are `null`, never invented.** For example, an estimate the API can't make yet is `null`, and the app hides that card.
- **Errors** use Problem Details (RFC 9457). The app shows a generic "couldn't load" state with retry; 404 on a single resource is expected (e.g. a removed tank).
- **Every endpoint is scoped to the signed-in user's account.** Auth is designed in milestone 3; until then the mock has one fixed user.
- **Numbers** are integers where they come from measurements (litres, percent).

## Endpoints

### `GET /v1/me` — the signed-in user

Used by: Home (greeting "Hello, Ahmad").

| Field | Type | Meaning |
|---|---|---|
| `id` | string | User ID |
| `displayName` | string | Name shown in the greeting |

### `GET /v1/groups` — the account's tank groups (paginated)

Used by: not shown yet; the group switcher on Home and group headers in My Tanks come in milestone 3.

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Group ID |
| `name` | string | User-chosen name, e.g. "My house" |
| `tankIds` | string[] | Tanks in the group, in display order |

### `GET /v1/tanks` — every tank in the account (paginated)

Used by: Home (the selected tank), My Tanks (the list), Statistics (the selected tank), Settings (device status: "Connected" or how many sensors are offline).

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Tank ID |
| `groupId` | string | The group it belongs to |
| `name` | string | User-chosen name, e.g. "Rooftop Tank" |
| `capacityLitres` | integer | Full capacity |
| `level` | object | One of the two shapes below |
| `daysRemainingEstimate` | integer \| null | "About 3 days" on Home; `null` until there is enough history |
| `device` | object | The sensor on this tank, below |

`level` when the tank has readings (`kind: "measured"`):

| Field | Type | Meaning |
|---|---|---|
| `kind` | `"measured"` | |
| `percent` | integer 0–100 | Current level, for the gauge, the list and the bar |
| `volumeLitres` | integer | Water in the tank now ("1,440 litres") |
| `status` | `"good"` \| `"medium"` \| `"low"` | Decided by the API's thresholds (proposal: Good ≥ 50%, Medium 20–49%, Low < 20%) |
| `measuredAt` | date-time | When the latest reading was measured ("Updated 12 minutes ago") |

`level` before the first reading: `{ "kind": "awaitingFirstReading" }`. The app shows "Waiting for the first reading".

`device`:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Device ID |
| `isOnline` | boolean | Whether the sensor reported within its expected interval (the API decides the cut-off) |
| `lastSeenAt` | date-time \| null | Last report; `null` if it never reported |
| `batteryStatus` | `"ok"` \| `"low"` | For warnings; the app doesn't show raw millivolts |

Question for the API: a household has a handful of tanks. Is a page size large enough for all of them acceptable, so screens can load them in one request?

### `GET /v1/tanks/{tankId}` — one tank

Same shape as one item of `GET /v1/tanks`. Not used by a screen yet: the tank detail screen comes in milestone 3. 404 if the tank doesn't exist or belongs to another account.

### `GET /v1/tanks/{tankId}/level-history?range=24h|week|month` — level over time

Used by: Statistics (the chart).

| Field | Type | Meaning |
|---|---|---|
| `tankId` | string | |
| `range` | `"24h"` \| `"week"` \| `"month"` | As requested |
| `points` | array | Oldest first: `{ at: date-time, levelPercent: integer 0–100 }` |

The mock's resolution: hourly points for 24 hours (25 points), every 6 hours for a week, daily for a month. The API should read these from its hourly and daily rollup tables (CLAUDE.md §5). Fewer than two points shows "No history yet".

### `GET /v1/groups/{groupId}/stats` — usage figures for a group

Used by: Statistics (the cards).

| Field | Type | Meaning |
|---|---|---|
| `groupId` | string | |
| `averageDailyConsumptionLitres` | integer \| null | "800 L daily average"; `null` until there is enough history |
| `fillsThisMonth` | integer | Fill events this calendar month (in Amman time) |
| `nextWaterArrivalExpectedAt` | date-time \| null | "Expected: Tuesday"; `null` until there is enough history |

Question for the API: are consumption and fills better per group (as here) or per tank? The design shows them on the same screen as one tank's chart.

### `GET /v1/notifications?cursor=` — the in-app alerts list (paginated, newest first)

Used by: Notifications (the list), Home ("Latest updates", the newest three; and the low-water pop-up for a new unread low-water alert).

Every item has:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Notification ID |
| `type` | string | One of the six types below |
| `createdAt` | date-time | When the event happened |
| `isRead` | boolean | Unread shows a "New" badge and counts towards the tab badge |

Extra fields per type. The app writes the title and text in the user's language from the type and these values, so the API sends values, not sentences:

| `type` | Extra fields | App text (English) |
|---|---|---|
| `waterArrived` | `groupId`, `groupName` | "Water has arrived! Water started flowing into {groupName}." |
| `waterStopped` | `groupId`, `groupName`, `addedLitres` (integer) | "Water supply stopped. {addedLitres} litres were added to {groupName}." |
| `tankFull` | `tankId`, `tankName` | "Tank is full! {tankName} reached 100%." |
| `lowWater` | `tankId`, `tankName`, `levelPercent` (integer) | "Water is running low! {tankName} is at {levelPercent}%." |
| `lowBattery` | `tankId`, `tankName` | "Low battery. Replace the batteries in the {tankName} sensor." |
| `deviceOffline` | `tankId`, `tankName` | "Sensor offline. The {tankName} sensor hasn't reported in." |

Names are copied into the notification (rather than looked up) so old alerts still read correctly after a tank is renamed or removed.

### `GET /v1/notifications/unread-count`

Used by: the Notifications tab badge and the bell on Home.

| Field | Type | Meaning |
|---|---|---|
| `unreadCount` | integer | Unread notifications in the whole list, not just the first page |

### `POST /v1/notifications/{notificationId}/read` — mark one as read

Used by: tapping a notification, and "Got it" on the low-water pop-up. No body; `204 No Content`. 404 for an unknown notification or one from another account.

### `DELETE /v1/notifications` — clear the list

Used by: the delete button on Notifications (after the user confirms). Removes every notification of the signed-in account from the in-app list; `204 No Content`.

Question for the API: should this delete, or hide (keep for history and support)? The app only needs them gone from the list.
