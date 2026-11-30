# API needs — what the app's screens use

This is the app's request to the api repo: every endpoint and field the screens use today, with what each value means. The backend designs its `/v1` app endpoints from it (ROADMAP milestone 4B). It is complete as of milestone 3: login, groups, tank detail, adding a tank, notification settings and sharing are included.

The app runs on a mock of these endpoints until then (`src/api/mock/`). Its TypeScript shapes are in `src/api/mock/types.ts`; this file is the readable version. Field names are suggestions in the app's style; the API's zod schemas decide the final names, and the app regenerates its client from the OpenAPI spec (milestone 5).

## Conventions the app relies on

- **The API computes, the app displays.** Levels, litres, status (Good / Medium / Low), estimates and fill counts all come from the API. The app does no level or volume maths.
- **Times** are UTC ISO 8601 strings (`2026-11-28T21:15:00.000Z`). The app converts them to Asia/Amman for display.
- **IDs** are opaque strings. The app never parses them.
- **Lists** use cursor pagination: `{ items: [...], nextCursor: string | null }`. Pass `?cursor=` to get the next page; `null` means the last page.
- **Unknown values are `null`, never invented.** For example, an estimate the API can't make yet is `null`, and the app hides that card.
- **Errors** use Problem Details (RFC 9457). The app shows a generic "couldn't load" state with retry; 404 on a single resource is expected (e.g. a removed tank). Where a form must tell the user *why* something failed, the app needs a stable problem `type` for it; these are listed per endpoint below and collected in [Problem types the app handles](#problem-types-the-app-handles).
- **Every endpoint is scoped to the signed-in user's account** (household), except the auth endpoints. Requests carry `Authorization: Bearer <accessToken>`.
- **Numbers** are integers where they come from measurements (litres, percent).

## Endpoints

### `GET /v1/me` — the signed-in user

Used by: Home (greeting "Hello, Ahmad"), Settings (account card).

| Field | Type | Meaning |
|---|---|---|
| `id` | string | User ID |
| `displayName` | string | Name shown in the greeting |
| `email` | string | Shown in Settings |

### `GET /v1/groups` — the account's tank groups (paginated)

Used by: My Tanks (group headings), the tank picker on Home, the group name on Home's switcher, the add-tank and edit-tank forms (choosing a group).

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
| `capacityLitres` | integer | Full capacity, computed by the API from `shape` |
| `shape` | object | Shape and inside dimensions, below |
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
| `signalStrength` | `"strong"` \| `"fair"` \| `"weak"` \| null | Wi-Fi signal graded by the API from the reported RSSI; `null` before the first report |
| `firmwareVersion` | string \| null | Semantic version last reported, e.g. `"1.0.3"`; `null` before the first report |

`shape` (all sizes are inside dimensions in **millimetres**; the app asks for whole centimetres and multiplies by 10):

| `kind` | Other fields |
|---|---|
| `"verticalCylinder"` (standing round tank, the usual rooftop tank) | `diameterMm`, `heightMm` |
| `"horizontalCylinder"` (lying round tank) | `diameterMm`, `lengthMm` |
| `"rectangular"` (box: concrete or steel ground tanks) | `lengthMm`, `widthMm`, `heightMm` |

The app accepts 20–1000 cm per size before sending; the API should validate its own range.

Question for the API: where the sensor is mounted relative to the full line (the calibration offset) is not asked for in the app. Is it a firmware/server calibration step in milestone 7, or should the add-tank flow ask for it?

Question for the API: a household has a handful of tanks. Is a page size large enough for all of them acceptable, so screens can load them in one request?

### `GET /v1/tanks/{tankId}` — one tank

Same shape as one item of `GET /v1/tanks`. Used by: tank detail, edit tank, and the add-tank flow's last step, which polls it every 5 seconds until `level.kind` becomes `"measured"`. 404 if the tank doesn't exist or belongs to another account.

### `GET /v1/tanks/{tankId}/level-history?range=24h|week|month` — level over time

Used by: Statistics and tank detail (the chart).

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

## Milestone 3 endpoints

### Auth (ADR 0005: email + password)

These don't need a signed-in user. Rate-limit them (CLAUDE.md §6).

| Endpoint | Body | Response | Used by |
|---|---|---|---|
| `POST /v1/auth/sign-up` | `displayName` (1–40 chars), `email`, `password` (8–128 chars) | `{ accessToken, refreshToken }`; the user gets a new household of their own, with no tanks | Sign up |
| `POST /v1/auth/sign-in` | `email`, `password` | `{ accessToken, refreshToken }` | Log in |
| `POST /v1/auth/password-reset` | `email` | `202`, **always**, so it can't reveal which emails have accounts; emails a 6-digit code | Forgot password |
| `POST /v1/auth/password-reset/confirm` | `email`, `code` (6 digits), `newPassword` | `204` | New password screen |
| `POST /v1/auth/sign-out` | `refreshToken` | `204`; revokes it | Settings → Log out (the app signs out locally even if this fails) |

Emails are matched case-insensitively and trimmed. The app sends codes with Western digits even if typed in Arabic-Indic digits.

Problem types: `invalid-credentials` (401, wrong email or password, never saying which), `email-taken` (409), `invalid-reset-code` (400, wrong or expired).

Refresh (`POST /v1/auth/refresh`) is wired in milestone 5 and not used by the mock.

Questions for the API:
- Must a new account verify its email before use? The app has no "verify your email" step yet; it can be added if so.
- How long is a reset code valid, and how many wrong tries are allowed?

### Groups

| Endpoint | Body | Response | Used by |
|---|---|---|---|
| `POST /v1/groups` | `name` (1–40 chars) | the new `Group` (no tanks) | My Tanks → New group; add-tank flow (first group, or a new one) |
| `PATCH /v1/groups/{groupId}` | `name` | the updated `Group` | My Tanks → group menu → Rename |
| `DELETE /v1/groups/{groupId}` | — | `204` | My Tanks → group menu → Delete |

Problem types: `group-not-empty` (409) when deleting a group that still has tanks, so no tank is ever left without a group. 404 for an unknown group or one from another account.

`GET /v1/groups/{groupId}/stats` should answer for a new group with no history too (`averageDailyConsumptionLitres: null`, `fillsThisMonth: 0`, `nextWaterArrivalExpectedAt: null`), not 404.

### Adding, editing and removing tanks

The QR code on a sensor holds its device ID and a one-time claim code. **Proposal until the firmware exists (milestone 7):** IDs look like `WT-7K2M9Q`, claim codes are 6 digits, and the QR code is a link `watertank://claim?d=<deviceId>&c=<claimCode>` (the app reads only `d` and `c`, so the scheme or domain can change). The app upper-cases the ID, adds a missing `WT-` and converts Arabic-Indic digits before sending.

| Endpoint | Body | Response | Used by |
|---|---|---|---|
| `POST /v1/devices/claims/check` | `deviceId`, `claimCode` | `204` if this sensor can be added | Add tank, step 1 (before the user types anything else) |
| `POST /v1/tanks` | `claim: { deviceId, claimCode }`, `name`, `groupId`, `shape` | the new `Tank`, with `level: { kind: "awaitingFirstReading" }` | Add tank, step 3 |
| `PUT /v1/tanks/{tankId}` | `name`, `groupId`, `shape` | the updated `Tank` | Edit tank |
| `DELETE /v1/tanks/{tankId}` | — | `204`; releases the sensor so it can be claimed again; readings stay (CLAUDE.md §5) | Tank detail → Remove tank |

Problem types: `invalid-claim` (400, unknown ID or wrong code; don't say which), `device-already-claimed` (409). 404 for an unknown tank or group.

Changing `shape` changes how readings turn into litres: per CLAUDE.md §5 that is a new calibration version, with old readings kept.

Questions for the API:
- After a tank is removed, does the sensor's printed claim code work again, or must the owner do something on the device? (The mock lets the same sensor be added again.)
- Should the check endpoint be rate-limited per account to stop guessing claim codes? The app expects `429` to show the generic error.

### Household and sharing (ADR 0005: invite codes)

| Endpoint | Body | Response | Used by |
|---|---|---|---|
| `GET /v1/household` | — | below | Settings → Tank sharing |
| `POST /v1/household/invites` | — | `{ code, expiresAt }`; replaces the previous code | Owner: Create invite code / Make a new code |
| `DELETE /v1/household/members/{userId}` | — | `204` | Owner: remove a member |
| `POST /v1/household/leave` | — | `204`; the user gets a new, empty household of their own | Member: Leave household |
| `POST /v1/household/join` | `inviteCode` | `204` | Join a household (Settings, or the empty Home screen) |

`GET /v1/household`:

| Field | Type | Meaning |
|---|---|---|
| `members` | array | `{ userId, displayName, role: "owner" \| "member", isCurrentUser: boolean }` |
| `activeInvite` | object \| null | `{ code, expiresAt }`, the owner's current code; always `null` for members |

Invite codes are 8 characters, upper-case letters and digits, without easily confused characters (no 0/O, 1/I/L). The app shows them as `ABCD-2345` and sends them upper-cased with no dash or spaces. The mock's codes last 48 hours; the API decides.

Problem types: `owner-only` (403, a member tried an owner action), `owner-cannot-leave` (409), `invalid-invite` (400, wrong or expired), `household-not-empty` (409, joining from an account that has tanks).

Questions for the API:
- Joining is only allowed from an account without tanks (so nobody's tanks are merged or lost). Is that the rule we want, or should joining move the user and leave their old household with its tanks?
- Can there be more than one owner, or a transfer of ownership? The app assumes exactly one owner.
- May members add, edit or remove tanks? The app currently lets everyone do so; the API decides.

### Notification preferences

Per user, not per household: each person chooses which alerts reach their phones. One category per Android notification channel (CLAUDE.md §7), plus low water:

| Endpoint | Body | Response | Used by |
|---|---|---|---|
| `GET /v1/me/notification-preferences` | — | `{ waterArriving, tankFullOrStopped, lowWater, lowBattery, deviceOffline }`, all booleans | Settings → Notifications |
| `PATCH /v1/me/notification-preferences` | any of those fields | the full object after the change | Each switch, saved as soon as it is flipped |

A turned-off category stops the push only; the alert still appears in `GET /v1/notifications`. `tankFull` and `waterStopped` notifications share the `tankFullOrStopped` category.

Note for CLAUDE.md §7: it lists four Android channels ("Water arriving", "Tank full / water stopped", "Low battery", "Device offline"). Low-water alerts exist (and are in the design), so the app proposes a fifth channel, "Low water", before channel IDs are fixed in milestone 6.

## Problem types the app handles

| `type` (suggested) | Status | Where the app shows a specific message |
|---|---|---|
| `invalid-credentials` | 401 | Log in |
| `email-taken` | 409 | Sign up |
| `invalid-reset-code` | 400 | New password |
| `invalid-claim` | 400 | Add tank (scan and shape steps) |
| `device-already-claimed` | 409 | Add tank (scan and shape steps) |
| `group-not-empty` | 409 | Delete group |
| `invalid-invite` | 400 | Join a household |
| `household-not-empty` | 409 | Join a household |
| `owner-only` | 403 | (generic message; the app hides owner actions from members) |
| `owner-cannot-leave` | 409 | Leave household |
| `not-found` | 404 | Rename group, edit tank |

Anything else shows a generic "Something went wrong" (or "You're offline").
