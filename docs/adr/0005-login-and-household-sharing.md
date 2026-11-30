# ADR 0005 — Email and password login, and sharing a household with an invite code

- **Status:** accepted
- **Date:** 2026-11-30

## Context

Milestone 3 builds sign up, log in and forgot password, and tank sharing. The roadmap left the login method open: email + password, phone + SMS code, or both. Phone numbers are common for accounts in Jordan, but every SMS costs money, on every sign-up and every login on a new phone. Tank sharing ("invite another person to the household") needs a way for a second person to join an account, and that choice depends on the login method.

Options considered for login:

1. **Email + password** — free to run, well understood, works with password managers. Forgot password needs an email sender.
2. **Phone + SMS code** — no passwords to forget, familiar in Jordan, but costs money per message and needs an SMS provider that delivers reliably in Jordan.
3. **Both** — the most flexible, but twice the screens, twice the API work, and SMS costs remain.

Options considered for sharing:

1. **Invite code** — the owner creates a short code and sends it however they like (WhatsApp, in person); the other person signs in and types it. Needs no email or SMS sending, and works with any login method.
2. **Invite by email or phone** — the owner types the other person's address and the server sends the invite. Needs a sender and the other person's details.

## Decision

- **Login is email + password** (decided by the developer, 2026-11-30). Phone sign-in can be added later as a second method on the same account without changing this one.
- **Forgot password sends a 6-digit code by email**, which the user types into the app together with a new password. A code works in Expo Go and on every phone; a reset link would need app links on our own domain, which doesn't exist until milestone 8.
- **Sessions:** a short-lived access token and a rotating refresh token (CLAUDE.md §6), saved on the phone with `expo-secure-store`, never in AsyncStorage. Signing out deletes them and clears all cached account data from the phone.
- **Sharing is by invite code** (decided by the developer, 2026-11-30). Only the household's owner creates codes; a new code replaces the old one, and codes expire. The other person enters the code under Settings → Tank sharing → Join a household, or from the empty Home screen. The share message holds the code only; it gets a link once the app has its own domain (milestone 8).
- **Roles:** a household has one owner and any number of members. Members see every tank; only the owner invites and removes people. Members can leave.
- **Tank status thresholds** are confirmed as proposed (decided by the developer, 2026-11-30): Good ≥ 50%, Medium 20–49%, Low < 20%. The API decides the status; the app only shows it.

## Consequences

- The API needs an email sender for password reset codes (milestone 4B). Which provider is an API decision.
- No SMS costs. If phone login is added later, it is a new ADR.
- The app never stores a password. It stores only the tokens, in secure storage.
- Open questions for the API are listed in `docs/api-needs.md` (whether new accounts must verify their email, what happens to a member's own tanks when they join another household).
