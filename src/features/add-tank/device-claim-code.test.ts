import { describe, expect, it } from '@jest/globals';

import {
  buildDeviceClaim,
  normaliseDeviceId,
  parseDeviceQrCode,
  validateClaimCode,
  validateDeviceId,
} from './device-claim-code';

describe('sensor claim codes', () => {
  it('reads the device ID and claim code from a sensor QR code', () => {
    expect(parseDeviceQrCode('watertank://claim?d=WT-7K2M9Q&c=483920')).toEqual({
      deviceId: 'WT-7K2M9Q',
      claimCode: '483920',
    });
  });

  it('reads the values whatever the link scheme or parameter order', () => {
    expect(parseDeviceQrCode('https://example.com/claim?c=483920&d=wt-7k2m9q')).toEqual({
      deviceId: 'WT-7K2M9Q',
      claimCode: '483920',
    });
  });

  it('ignores QR codes that are not sensor labels', () => {
    expect(parseDeviceQrCode('https://example.com')).toBeNull();
    expect(parseDeviceQrCode('watertank://claim?d=WT-7K2M9Q&c=12')).toBeNull();
    expect(parseDeviceQrCode('watertank://claim?d=%E0%A4%A&c=483920')).toBeNull();
  });

  it('accepts typed IDs without the prefix, in lower case or with spaces', () => {
    expect(normaliseDeviceId(' 7k2 m9q ')).toBe('WT-7K2M9Q');
    expect(normaliseDeviceId('wt7k2m9q')).toBe('WT-7K2M9Q');
    expect(validateDeviceId('7K2M9Q')).toBeNull();
    expect(validateDeviceId('WT-7K2')).toBe('invalidDeviceId');
    expect(validateDeviceId('')).toBe('required');
  });

  it('accepts claim codes typed with Arabic-Indic digits', () => {
    expect(validateClaimCode('٤٨٣٩٢٠')).toBeNull();
    expect(validateClaimCode('48392')).toBe('invalidClaimCode');
    expect(buildDeviceClaim('WT-7K2M9Q', '٤٨٣ ٩٢٠')).toEqual({
      deviceId: 'WT-7K2M9Q',
      claimCode: '483920',
    });
  });
});
