/**
 * TEMPORARY (removed in milestone 5): the fake household the mock API serves.
 * One group ("My house") with three tanks: Rooftop 72% (good), Ground 35%
 * (medium) and Garden 12% (low), notifications of every type, and level
 * histories that include a fill in the last 24 hours. Ahmad owns the
 * household and Sara is a member. Times are relative to `now`, so "5 min
 * ago" stays realistic whenever the app starts.
 */
import { buildLevelHistory, type MockFill, type MockTankUsage } from './level-history';
import type {
  AppNotification,
  CurrentUser,
  DeviceClaim,
  DeviceId,
  Group,
  GroupId,
  GroupStats,
  HouseholdInvite,
  HouseholdRole,
  NotificationId,
  NotificationPreferences,
  StatsRange,
  Tank,
  TankId,
  TankLevelHistory,
  UserId,
} from './types';

export interface MockHouseholdMember {
  userId: UserId;
  displayName: string;
  role: HouseholdRole;
}

/** A tank added in the app whose sensor "reports" its first reading at `dueAt`. */
export interface MockPendingFirstReading {
  tankId: TankId;
  dueAt: string;
}

export interface MockData {
  currentUser: CurrentUser;
  members: MockHouseholdMember[];
  activeInvite: HouseholdInvite | null;
  groups: Group[];
  tanks: Tank[];
  /** Newest first, as the API will return them. */
  notifications: AppNotification[];
  groupStats: GroupStats[];
  levelHistory: (tankId: TankId, range: StatsRange) => TankLevelHistory;
  notificationPreferences: NotificationPreferences;
  /** Sensors that exist but no account has claimed yet (see MOCK_UNCLAIMED_DEVICES). */
  unclaimedDevices: DeviceClaim[];
  pendingFirstReadings: MockPendingFirstReading[];
}

export const MOCK_OWNER: CurrentUser = {
  id: 'user-ahmad' as UserId,
  displayName: 'Ahmad',
  email: 'ahmad@example.com',
};

export const MOCK_MEMBER: CurrentUser = {
  id: 'user-sara' as UserId,
  displayName: 'Sara',
  email: 'sara@example.com',
};

/**
 * Sensors you can add in the add-tank flow: type one of these in "Enter the
 * code instead", or scan a QR code made from it (format in
 * src/features/add-tank/device-claim-code.ts).
 */
export const MOCK_UNCLAIMED_DEVICES: readonly DeviceClaim[] = [
  { deviceId: 'WT-7K2M9Q' as DeviceId, claimCode: '483920' },
  { deviceId: 'WT-3HX8LD' as DeviceId, claimCode: '105774' },
  { deviceId: 'WT-9PQ4ZC' as DeviceId, claimCode: '662013' },
];

const ALL_ALERTS_ON: NotificationPreferences = {
  waterArriving: true,
  tankFullOrStopped: true,
  lowWater: true,
  lowBattery: true,
  deviceOffline: true,
};

/** How long the household's current invite code stays valid, in hours. */
const MOCK_INVITE_VALID_HOURS = 48;

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;

// Mains water in the mock arrives every 3.5 days (twice a week, typical in
// Amman). The last fill started 18 hours ago and lasted 4 hours.
const HOURS_BETWEEN_FILLS = 84;
const LAST_FILL_ENDED_HOURS_AGO = 14;
const FILL_DURATION_HOURS = 4;
const PAST_FILL_COUNT = 9;

const HOUSE_GROUP_ID = 'group-house' as GroupId;
const ROOFTOP_ID = 'tank-rooftop' as TankId;
const GROUND_ID = 'tank-ground' as TankId;
const GARDEN_ID = 'tank-garden' as TankId;

function fillSchedule(gainPercent: number): MockFill[] {
  return Array.from({ length: PAST_FILL_COUNT }, (_, index) => ({
    endedHoursAgo: LAST_FILL_ENDED_HOURS_AGO + index * HOURS_BETWEEN_FILLS,
    durationHours: FILL_DURATION_HOURS,
    gainPercent,
  }));
}

const TANK_USAGE: Record<string, MockTankUsage> = {
  [ROOFTOP_ID]: { currentPercent: 72, usagePercentPerHour: 0.7, fills: fillSchedule(59) },
  [GROUND_ID]: { currentPercent: 35, usagePercentPerHour: 0.4, fills: fillSchedule(30) },
  [GARDEN_ID]: { currentPercent: 12, usagePercentPerHour: 0.25, fills: fillSchedule(20) },
};

function minutesAgo(now: Date, minutes: number): string {
  return new Date(now.getTime() - minutes * MS_PER_MINUTE).toISOString();
}

function hoursAgo(now: Date, hours: number): string {
  return new Date(now.getTime() - hours * MS_PER_HOUR).toISOString();
}

function hoursFromNow(now: Date, hours: number): string {
  return new Date(now.getTime() + hours * MS_PER_HOUR).toISOString();
}

// Shapes are inside dimensions that give each tank its capacity.
function buildTanks(now: Date): Tank[] {
  const measuredAt = minutesAgo(now, 12);
  return [
    {
      id: ROOFTOP_ID,
      groupId: HOUSE_GROUP_ID,
      name: 'Rooftop Tank',
      capacityLitres: 2000,
      shape: { kind: 'verticalCylinder', diameterMm: 1150, heightMm: 1930 },
      level: { kind: 'measured', percent: 72, volumeLitres: 1440, status: 'good', measuredAt },
      daysRemainingEstimate: 3,
      device: {
        id: 'WT-A1B2C3' as DeviceId,
        isOnline: true,
        lastSeenAt: measuredAt,
        batteryStatus: 'ok',
        signalStrength: 'strong',
        firmwareVersion: '1.0.3',
      },
    },
    {
      id: GROUND_ID,
      groupId: HOUSE_GROUP_ID,
      name: 'Ground Tank',
      capacityLitres: 4000,
      shape: { kind: 'rectangular', lengthMm: 2000, widthMm: 1600, heightMm: 1250 },
      level: { kind: 'measured', percent: 35, volumeLitres: 1400, status: 'medium', measuredAt },
      daysRemainingEstimate: 5,
      device: {
        id: 'WT-D4E5F6' as DeviceId,
        isOnline: true,
        lastSeenAt: measuredAt,
        batteryStatus: 'low',
        signalStrength: 'fair',
        firmwareVersion: '1.0.3',
      },
    },
    {
      id: GARDEN_ID,
      groupId: HOUSE_GROUP_ID,
      name: 'Garden Tank',
      capacityLitres: 1000,
      shape: { kind: 'horizontalCylinder', diameterMm: 900, lengthMm: 1572 },
      level: { kind: 'measured', percent: 12, volumeLitres: 120, status: 'low', measuredAt },
      // Too little history yet: the app must hide the estimate, not invent one.
      daysRemainingEstimate: null,
      device: {
        id: 'WT-G7H8J9' as DeviceId,
        isOnline: true,
        lastSeenAt: measuredAt,
        batteryStatus: 'ok',
        signalStrength: 'weak',
        firmwareVersion: '1.0.2',
      },
    },
  ];
}

function notificationId(value: string): NotificationId {
  return value as NotificationId;
}

function pastFillNotifications(now: Date): AppNotification[] {
  return Array.from({ length: PAST_FILL_COUNT }, (_, index) => {
    const endedHoursAgo = LAST_FILL_ENDED_HOURS_AGO + index * HOURS_BETWEEN_FILLS;
    const isRecent = index === 0;
    return [
      {
        id: notificationId(`notification-stopped-${index}`),
        type: 'waterStopped',
        groupId: HOUSE_GROUP_ID,
        groupName: 'My house',
        addedLitres: 2350,
        createdAt: hoursAgo(now, endedHoursAgo),
        isRead: !isRecent,
      },
      {
        id: notificationId(`notification-arrived-${index}`),
        type: 'waterArrived',
        groupId: HOUSE_GROUP_ID,
        groupName: 'My house',
        createdAt: hoursAgo(now, endedHoursAgo + FILL_DURATION_HOURS),
        isRead: !isRecent,
      },
    ] satisfies AppNotification[];
  }).flat();
}

function buildNotifications(now: Date): AppNotification[] {
  const notifications: AppNotification[] = [
    {
      id: notificationId('notification-low-water'),
      type: 'lowWater',
      tankId: GARDEN_ID,
      tankName: 'Garden Tank',
      levelPercent: 15,
      createdAt: minutesAgo(now, 10),
      isRead: false,
    },
    {
      id: notificationId('notification-low-battery'),
      type: 'lowBattery',
      tankId: GROUND_ID,
      tankName: 'Ground Tank',
      createdAt: hoursAgo(now, 48),
      isRead: true,
    },
    {
      id: notificationId('notification-offline'),
      type: 'deviceOffline',
      tankId: GARDEN_ID,
      tankName: 'Garden Tank',
      createdAt: hoursAgo(now, 72),
      isRead: true,
    },
    {
      id: notificationId('notification-full'),
      type: 'tankFull',
      tankId: ROOFTOP_ID,
      tankName: 'Rooftop Tank',
      createdAt: hoursAgo(now, LAST_FILL_ENDED_HOURS_AGO + HOURS_BETWEEN_FILLS),
      isRead: true,
    },
    ...pastFillNotifications(now),
  ];
  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function buildGroupStats(now: Date): GroupStats[] {
  const hoursUntilNextFill = HOURS_BETWEEN_FILLS - LAST_FILL_ENDED_HOURS_AGO - FILL_DURATION_HOURS;
  return [
    {
      groupId: HOUSE_GROUP_ID,
      averageDailyConsumptionLitres: 800,
      fillsThisMonth: 4,
      nextWaterArrivalExpectedAt: hoursFromNow(now, hoursUntilNextFill),
    },
  ];
}

function householdInvite(now: Date): HouseholdInvite {
  return { code: 'K7PM4QRT', expiresAt: hoursFromNow(now, MOCK_INVITE_VALID_HOURS) };
}

export function createMockData(now: Date, currentUser: CurrentUser = MOCK_OWNER): MockData {
  return {
    currentUser,
    members: [
      { userId: MOCK_OWNER.id, displayName: MOCK_OWNER.displayName, role: 'owner' },
      { userId: MOCK_MEMBER.id, displayName: MOCK_MEMBER.displayName, role: 'member' },
    ],
    activeInvite: householdInvite(now),
    // One category off, so the settings screen shows both states.
    notificationPreferences: { ...ALL_ALERTS_ON, lowBattery: false },
    unclaimedDevices: [...MOCK_UNCLAIMED_DEVICES],
    pendingFirstReadings: [],
    groups: [{ id: HOUSE_GROUP_ID, name: 'My house', tankIds: [ROOFTOP_ID, GROUND_ID, GARDEN_ID] }],
    tanks: buildTanks(now),
    notifications: buildNotifications(now),
    groupStats: buildGroupStats(now),
    levelHistory: (tankId, range) => {
      const usage = TANK_USAGE[tankId];
      return { tankId, range, points: usage ? buildLevelHistory(usage, range, now) : [] };
    },
  };
}

/** A new account: signed in, but no tanks, alerts or history yet. */
export function createEmptyMockData(user: CurrentUser = MOCK_OWNER): MockData {
  return {
    currentUser: user,
    members: [{ userId: user.id, displayName: user.displayName, role: 'owner' }],
    activeInvite: null,
    notificationPreferences: { ...ALL_ALERTS_ON },
    unclaimedDevices: [...MOCK_UNCLAIMED_DEVICES],
    pendingFirstReadings: [],
    groups: [],
    tanks: [],
    notifications: [],
    groupStats: [],
    levelHistory: (tankId, range) => ({ tankId, range, points: [] }),
  };
}
