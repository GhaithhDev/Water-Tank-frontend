/**
 * TEMPORARY (removed in milestone 5): fake endpoints that add, change and
 * remove tanks, and check a sensor's claim code. A tank added here has no
 * reading at first; its sensor "reports" a few seconds later, so the add-tank
 * flow's "waiting for the first reading" step can be seen working.
 */
import type { MockData } from './mock-data';
import { fail, newMockId, notFound, respond } from './mock-server';
import type {
  DeviceClaim,
  GroupId,
  NewTankInput,
  Tank,
  TankId,
  TankInput,
  TankShape,
} from './types';

/** How long after adding a tank its sensor "sends" the first reading, in ms. */
export const MOCK_FIRST_READING_DELAY_MS = 8000;

/** The level a newly added tank's first reading shows, in percent. */
const MOCK_FIRST_READING_PERCENT = 64;

/**
 * Claim code of a sensor whose tank was removed, so it can be added again in
 * the mock. Whether the real API keeps the printed code or issues a new one
 * is a question in docs/api-needs.md.
 */
export const MOCK_RELEASED_CLAIM_CODE = '000000';

const CUBIC_MM_PER_LITRE = 1_000_000;

/**
 * Capacity from the shape. Only the mock does this maths; the real value
 * comes from the API's domain code (CLAUDE.md §2).
 */
function mockCapacityLitres(shape: TankShape): number {
  const cubicMm =
    shape.kind === 'rectangular'
      ? shape.lengthMm * shape.widthMm * shape.heightMm
      : Math.PI *
        (shape.diameterMm / 2) ** 2 *
        (shape.kind === 'verticalCylinder' ? shape.heightMm : shape.lengthMm);
  return Math.round(cubicMm / CUBIC_MM_PER_LITRE);
}

function findTank(data: MockData, tankId: TankId): Tank {
  return data.tanks.find((tank) => tank.id === tankId) ?? notFound('tank');
}

function requireGroup(data: MockData, groupId: GroupId): void {
  if (!data.groups.some((group) => group.id === groupId)) {
    notFound('group');
  }
}

function removeFromGroups(data: MockData, tankId: TankId): void {
  for (const group of data.groups) {
    group.tankIds = group.tankIds.filter((id) => id !== tankId);
  }
}

function addToGroup(data: MockData, tankId: TankId, groupId: GroupId): void {
  data.groups.find((group) => group.id === groupId)?.tankIds.push(tankId);
}

function checkClaim(data: MockData, claim: DeviceClaim): void {
  if (data.tanks.some((tank) => tank.device.id === claim.deviceId)) {
    fail('device-already-claimed', 'device is already on a tank');
  }
  const isValid = data.unclaimedDevices.some(
    (device) => device.deviceId === claim.deviceId && device.claimCode === claim.claimCode,
  );
  if (!isValid) {
    fail('invalid-claim', 'unknown device or wrong claim code');
  }
}

/** Gives every tank whose first reading is due a reading, as if its sensor reported. */
export function deliverDueFirstReadings(data: MockData, now: Date): void {
  const due = data.pendingFirstReadings.filter((pending) => new Date(pending.dueAt) <= now);
  for (const { tankId } of due) {
    const tank = data.tanks.find((candidate) => candidate.id === tankId);
    if (tank === undefined) {
      continue;
    }
    const measuredAt = now.toISOString();
    tank.level = {
      kind: 'measured',
      percent: MOCK_FIRST_READING_PERCENT,
      volumeLitres: Math.round((tank.capacityLitres * MOCK_FIRST_READING_PERCENT) / 100),
      status: 'good',
      measuredAt,
    };
    tank.device = {
      ...tank.device,
      isOnline: true,
      lastSeenAt: measuredAt,
      signalStrength: 'strong',
      firmwareVersion: '1.0.3',
    };
  }
  data.pendingFirstReadings = data.pendingFirstReadings.filter((pending) => !due.includes(pending));
}

/** POST /v1/devices/claims/check — 204 if the sensor can be added. */
export function checkDeviceClaim(claim: DeviceClaim): Promise<void> {
  return respond((data) => {
    checkClaim(data, claim);
  });
}

/** POST /v1/tanks — adds a tank and claims its sensor for the account. */
export function createTank(input: NewTankInput): Promise<Tank> {
  return respond((data) => {
    checkClaim(data, input.claim);
    requireGroup(data, input.groupId);
    const tank: Tank = {
      id: newMockId('tank') as TankId,
      groupId: input.groupId,
      name: input.name,
      shape: input.shape,
      capacityLitres: mockCapacityLitres(input.shape),
      level: { kind: 'awaitingFirstReading' },
      daysRemainingEstimate: null,
      device: {
        id: input.claim.deviceId,
        isOnline: false,
        lastSeenAt: null,
        batteryStatus: 'ok',
        signalStrength: null,
        firmwareVersion: null,
      },
    };
    data.tanks.push(tank);
    addToGroup(data, tank.id, input.groupId);
    data.unclaimedDevices = data.unclaimedDevices.filter(
      (device) => device.deviceId !== input.claim.deviceId,
    );
    data.pendingFirstReadings.push({
      tankId: tank.id,
      dueAt: new Date(Date.now() + MOCK_FIRST_READING_DELAY_MS).toISOString(),
    });
    return tank;
  });
}

/** PUT /v1/tanks/{tankId} — name, group and shape. */
export function updateTank(tankId: TankId, input: TankInput): Promise<Tank> {
  return respond((data) => {
    const tank = findTank(data, tankId);
    requireGroup(data, input.groupId);
    if (tank.groupId !== input.groupId) {
      removeFromGroups(data, tankId);
      addToGroup(data, tankId, input.groupId);
    }
    tank.name = input.name;
    tank.groupId = input.groupId;
    tank.shape = input.shape;
    tank.capacityLitres = mockCapacityLitres(input.shape);
    if (tank.level.kind === 'measured') {
      tank.level.volumeLitres = Math.round((tank.capacityLitres * tank.level.percent) / 100);
    }
    return tank;
  });
}

/**
 * DELETE /v1/tanks/{tankId} — removes the tank and releases its sensor so it
 * can be added again. Its readings stay on the server (CLAUDE.md §5).
 */
export function deleteTank(tankId: TankId): Promise<void> {
  return respond((data) => {
    const tank = findTank(data, tankId);
    data.tanks = data.tanks.filter((candidate) => candidate.id !== tankId);
    removeFromGroups(data, tankId);
    data.pendingFirstReadings = data.pendingFirstReadings.filter(
      (pending) => pending.tankId !== tankId,
    );
    data.unclaimedDevices.push({ deviceId: tank.device.id, claimCode: MOCK_RELEASED_CLAIM_CODE });
  });
}
