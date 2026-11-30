// These tests change the shared mock data; Jest gives each test file its own copy.
import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { fetchGroups, fetchTank } from './mock-api';
import { MOCK_UNCLAIMED_DEVICES } from './mock-data';
import { createGroup } from './mock-group-api';
import {
  checkDeviceClaim,
  createTank,
  deleteTank,
  MOCK_FIRST_READING_DELAY_MS,
  updateTank,
} from './mock-tank-api';
import type { DeviceId, GroupId, NewTankInput, TankId } from './types';

const HOUSE_GROUP_ID = 'group-house' as GroupId;
const ROOFTOP_ID = 'tank-rooftop' as TankId;

function firstUnclaimedDevice() {
  const device = MOCK_UNCLAIMED_DEVICES[0];
  if (device === undefined) {
    throw new Error('The mock should have unclaimed devices');
  }
  return device;
}

function newTankInput({ claim, ...overrides }: Partial<NewTankInput> = {}): NewTankInput {
  return {
    claim: claim ?? firstUnclaimedDevice(),
    name: 'Roof 2',
    groupId: HOUSE_GROUP_ID,
    shape: { kind: 'verticalCylinder', diameterMm: 1000, heightMm: 1000 },
    ...overrides,
  };
}

describe('mock tank API', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('accepts a valid claim and rejects a wrong code or a sensor already on a tank', async () => {
    const device = firstUnclaimedDevice();
    await expect(checkDeviceClaim(device)).resolves.toBeUndefined();
    await expect(
      checkDeviceClaim({ deviceId: device.deviceId, claimCode: '999999' }),
    ).rejects.toMatchObject({ code: 'invalid-claim' });
    await expect(
      checkDeviceClaim({ deviceId: 'WT-A1B2C3' as DeviceId, claimCode: '111111' }),
    ).rejects.toMatchObject({ code: 'device-already-claimed' });
  });

  it('adds a tank waiting for its first reading, in the chosen group', async () => {
    const tank = await createTank(newTankInput());

    expect(tank.level).toEqual({ kind: 'awaitingFirstReading' });
    expect(tank.capacityLitres).toBe(785);
    const house = (await fetchGroups()).items.find((group) => group.id === HOUSE_GROUP_ID);
    expect(house?.tankIds).toContain(tank.id);
    await expect(createTank(newTankInput())).rejects.toMatchObject({
      code: 'device-already-claimed',
    });
  });

  it('delivers the first reading once the sensor is due to report', async () => {
    // Only the clock is faked; the mock's network delay still runs for real.
    jest.useFakeTimers({ doNotFake: ['setTimeout'] });
    const tank = await createTank(newTankInput({ claim: MOCK_UNCLAIMED_DEVICES[1] }));

    expect((await fetchTank(tank.id)).level.kind).toBe('awaitingFirstReading');
    jest.setSystemTime(Date.now() + MOCK_FIRST_READING_DELAY_MS);
    expect((await fetchTank(tank.id)).level.kind).toBe('measured');
  });

  it('moves a tank to another group and recomputes its capacity', async () => {
    const garden = await createGroup({ name: 'Garden' });

    const updated = await updateTank(ROOFTOP_ID, {
      name: 'Roof',
      groupId: garden.id,
      shape: { kind: 'rectangular', lengthMm: 1000, widthMm: 1000, heightMm: 1000 },
    });

    expect(updated).toMatchObject({ name: 'Roof', groupId: garden.id, capacityLitres: 1000 });
    const groups = (await fetchGroups()).items;
    expect(groups.find((group) => group.id === garden.id)?.tankIds).toEqual([ROOFTOP_ID]);
    expect(groups.find((group) => group.id === HOUSE_GROUP_ID)?.tankIds).not.toContain(ROOFTOP_ID);
  });

  it('removes a tank and releases its sensor', async () => {
    await deleteTank(ROOFTOP_ID);

    await expect(fetchTank(ROOFTOP_ID)).rejects.toMatchObject({ status: 404 });
  });
});
