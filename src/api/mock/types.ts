/**
 * TEMPORARY (removed in milestone 5): the response shapes we expect the API
 * to return, written by hand only because the API does not exist yet. In
 * milestone 5 these are replaced by types generated from the API's OpenAPI
 * spec, and docs/api-needs.md records every field used here.
 *
 * All values are computed by the API (levels, litres, status, estimates);
 * the app only displays them. Timestamps are UTC ISO 8601 strings.
 */

declare const brand: unique symbol;
/** A string ID that can't be mixed up with another kind of ID. */
type Brand<Base, Name extends string> = Base & { readonly [brand]: Name };

export type UserId = Brand<string, 'UserId'>;
export type GroupId = Brand<string, 'GroupId'>;
export type TankId = Brand<string, 'TankId'>;
export type DeviceId = Brand<string, 'DeviceId'>;
export type NotificationId = Brand<string, 'NotificationId'>;

/** UTC date-time in ISO 8601, e.g. "2026-11-28T21:15:00.000Z". */
export type IsoDateTime = string;

/** One page of a list endpoint (all lists use cursor pagination). */
export interface Page<Item> {
  items: Item[];
  /** Pass back to get the next page; null on the last page. */
  nextCursor: string | null;
}

export interface CurrentUser {
  id: UserId;
  displayName: string;
  email: string;
}

/**
 * What sign in and sign up return. The access token is short-lived; the
 * refresh token rotates on every refresh (CLAUDE.md §6). Both are kept in
 * secure storage on the phone.
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  displayName: string;
  email: string;
  password: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirmation {
  email: string;
  /** The 6-digit code from the reset email. */
  code: string;
  newPassword: string;
}

export interface Group {
  id: GroupId;
  name: string;
  tankIds: TankId[];
}

export interface GroupInput {
  name: string;
}

/** Good ≥ 50%, Medium 20–49%, Low < 20%: decided by the API, not the app. */
export type TankLevelStatus = 'good' | 'medium' | 'low';

export type TankLevel =
  | {
      kind: 'measured';
      /** 0–100, rounded by the API. */
      percent: number;
      volumeLitres: number;
      status: TankLevelStatus;
      measuredAt: IsoDateTime;
    }
  | { kind: 'awaitingFirstReading' };

/** Wi-Fi signal at the sensor, graded by the API from the reported RSSI. */
export type SignalStrength = 'strong' | 'fair' | 'weak';

export interface DeviceSummary {
  id: DeviceId;
  isOnline: boolean;
  /** Null until the device has reported at least once. */
  lastSeenAt: IsoDateTime | null;
  batteryStatus: 'ok' | 'low';
  /** Null until the device has reported at least once. */
  signalStrength: SignalStrength | null;
  /** Semantic version the device last reported, e.g. "1.0.3"; null before. */
  firmwareVersion: string | null;
}

/**
 * The tank's shape and inside dimensions, in millimetres. The API turns a
 * measured distance into litres from these; the app never does that maths.
 */
export type TankShape =
  | { kind: 'verticalCylinder'; diameterMm: number; heightMm: number }
  | { kind: 'horizontalCylinder'; diameterMm: number; lengthMm: number }
  | { kind: 'rectangular'; lengthMm: number; widthMm: number; heightMm: number };

export type TankShapeKind = TankShape['kind'];

export interface Tank {
  id: TankId;
  groupId: GroupId;
  name: string;
  /** Computed by the API from the shape. */
  capacityLitres: number;
  shape: TankShape;
  level: TankLevel;
  /** Null until there is enough history for an estimate; never invented. */
  daysRemainingEstimate: number | null;
  device: DeviceSummary;
}

/** The editable parts of a tank. */
export interface TankInput {
  name: string;
  groupId: GroupId;
  shape: TankShape;
}

/** What the QR code on a sensor holds (or the user types in). */
export interface DeviceClaim {
  deviceId: DeviceId;
  /** One-time code printed with the device ID; proves the user has the sensor. */
  claimCode: string;
}

/** Adds a tank and links (claims) its sensor to the account in one step. */
export interface NewTankInput extends TankInput {
  claim: DeviceClaim;
}

export type StatsRange = '24h' | 'week' | 'month';

export interface LevelPoint {
  at: IsoDateTime;
  levelPercent: number;
}

export interface TankLevelHistory {
  tankId: TankId;
  range: StatsRange;
  /** Oldest first; hourly or daily summaries depending on the range. */
  points: LevelPoint[];
}

export interface GroupStats {
  groupId: GroupId;
  /** Null until there is enough history. */
  averageDailyConsumptionLitres: number | null;
  fillsThisMonth: number;
  /** Null until there is enough history; never invented. */
  nextWaterArrivalExpectedAt: IsoDateTime | null;
}

interface NotificationBase {
  id: NotificationId;
  createdAt: IsoDateTime;
  isRead: boolean;
}

export type AppNotification = NotificationBase &
  (
    | { type: 'waterArrived'; groupId: GroupId; groupName: string }
    | { type: 'waterStopped'; groupId: GroupId; groupName: string; addedLitres: number }
    | { type: 'tankFull'; tankId: TankId; tankName: string }
    | { type: 'lowWater'; tankId: TankId; tankName: string; levelPercent: number }
    | { type: 'lowBattery'; tankId: TankId; tankName: string }
    | { type: 'deviceOffline'; tankId: TankId; tankName: string }
  );

export type NotificationType = AppNotification['type'];

export interface UnreadNotificationCount {
  unreadCount: number;
}

/**
 * Alert categories a user can turn on or off, one per Android notification
 * channel (CLAUDE.md §7). "Tank full" and "water stopped" share a category.
 */
export type AlertCategory =
  'waterArriving' | 'tankFullOrStopped' | 'lowWater' | 'lowBattery' | 'deviceOffline';

/** Per user: whether each alert category is pushed to this user's phones. */
export type NotificationPreferences = Record<AlertCategory, boolean>;

export type HouseholdRole = 'owner' | 'member';

export interface HouseholdMember {
  userId: UserId;
  displayName: string;
  role: HouseholdRole;
  isCurrentUser: boolean;
}

/** A code another person enters to join the household. */
export interface HouseholdInvite {
  /** Eight letters and digits, shown as "ABCD-2345". */
  code: string;
  expiresAt: IsoDateTime;
}

export interface Household {
  members: HouseholdMember[];
  /** Only the owner sees the current invite; null when there is none. */
  activeInvite: HouseholdInvite | null;
}

export interface JoinHouseholdRequest {
  inviteCode: string;
}
