/**
 * Reading and checking what identifies a sensor: its ID and one-time claim
 * code, from the QR code on its label or typed by hand.
 *
 * PROPOSAL until the firmware and labels exist (milestone 7; listed in
 * docs/api-needs.md):
 *   - Device IDs look like "WT-7K2M9Q": "WT-" and six letters or digits.
 *   - Claim codes are six digits.
 *   - The QR code holds a link: watertank://claim?d=WT-7K2M9Q&c=483920
 *     A link lets the phone's own camera app open this app later. Only the
 *     `d` and `c` values are read, so the scheme or domain can change
 *     without breaking labels already printed.
 */
import type { DeviceClaim, DeviceId } from '@/api/mock';
import { toWesternDigits } from '@/lib/digits';
import type { ValidationProblem } from '@/lib/validation';

const DEVICE_ID_PREFIX = 'WT-';
const DEVICE_ID_PATTERN = /^WT-[A-Z0-9]{6}$/;
const CLAIM_CODE_PATTERN = /^\d{6}$/;
const QR_DEVICE_PARAM = /[?&]d=([^&#]+)/;
const QR_CLAIM_PARAM = /[?&]c=([^&#]+)/;

/**
 * The ID as the API expects it: upper case, no spaces, with the "WT-"
 * prefix even if the user left it out.
 */
export function normaliseDeviceId(text: string): string {
  const compact = toWesternDigits(text).replace(/\s/g, '').toUpperCase();
  const withoutPrefix = compact.replace(/^WT-?/, '');
  return `${DEVICE_ID_PREFIX}${withoutPrefix}`;
}

export function normaliseClaimCode(text: string): string {
  return toWesternDigits(text).replace(/\s/g, '');
}

export function validateDeviceId(text: string): ValidationProblem | null {
  if (text.trim() === '') {
    return 'required';
  }
  return DEVICE_ID_PATTERN.test(normaliseDeviceId(text)) ? null : 'invalidDeviceId';
}

export function validateClaimCode(text: string): ValidationProblem | null {
  if (text.trim() === '') {
    return 'required';
  }
  return CLAIM_CODE_PATTERN.test(normaliseClaimCode(text)) ? null : 'invalidClaimCode';
}

/** The claim from typed values, or null while either value is invalid. */
export function buildDeviceClaim(deviceIdText: string, claimCodeText: string): DeviceClaim | null {
  if (validateDeviceId(deviceIdText) !== null || validateClaimCode(claimCodeText) !== null) {
    return null;
  }
  return {
    deviceId: normaliseDeviceId(deviceIdText) as DeviceId,
    claimCode: normaliseClaimCode(claimCodeText),
  };
}

function readParam(payload: string, pattern: RegExp): string | null {
  const encoded = pattern.exec(payload)?.[1];
  if (encoded === undefined) {
    return null;
  }
  try {
    return decodeURIComponent(encoded);
  } catch {
    // Not valid percent-encoding: not one of our labels.
    return null;
  }
}

/** The claim in a scanned QR code, or null if it isn't one of our sensor labels. */
export function parseDeviceQrCode(payload: string): DeviceClaim | null {
  const deviceId = readParam(payload, QR_DEVICE_PARAM);
  const claimCode = readParam(payload, QR_CLAIM_PARAM);
  if (deviceId === null || claimCode === null) {
    return null;
  }
  return buildDeviceClaim(deviceId, claimCode);
}
