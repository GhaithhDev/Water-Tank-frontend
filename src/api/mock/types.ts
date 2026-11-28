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
}

export interface Group {
  id: GroupId;
  name: string;
  tankIds: TankId[];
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

export interface DeviceSummary {
  id: DeviceId;
  isOnline: boolean;
  /** Null until the device has reported at least once. */
  lastSeenAt: IsoDateTime | null;
  batteryStatus: 'ok' | 'low';
}

export interface Tank {
  id: TankId;
  groupId: GroupId;
  name: string;
  capacityLitres: number;
  level: TankLevel;
  /** Null until there is enough history for an estimate; never invented. */
  daysRemainingEstimate: number | null;
  device: DeviceSummary;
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
