/**
 * TEMPORARY (removed in milestone 5): the shared plumbing of the fake API.
 * Every mock endpoint runs through `respond`, which waits like a network
 * round trip, fails in the "error" scenario, and returns a JSON copy so
 * screens can't change the mock's data by accident.
 */
import { createEmptyMockData, createMockData, type MockData } from './mock-data';
import { getMockScenario, MOCK_RESPONSE_DELAY_MS } from './mock-scenario';

/**
 * Why a request failed, standing in for the `type` of the API's Problem
 * Details response (RFC 9457). The app maps these to messages in one place
 * (src/lib/api-error.ts).
 */
export type MockApiErrorCode =
  | 'not-found'
  | 'service-unavailable'
  | 'invalid-credentials'
  | 'email-taken'
  | 'invalid-reset-code'
  | 'invalid-claim'
  | 'device-already-claimed'
  | 'group-not-empty'
  | 'invalid-invite'
  | 'household-not-empty'
  | 'owner-only'
  | 'owner-cannot-leave';

const HTTP_STATUS_BY_CODE: Record<MockApiErrorCode, number> = {
  'not-found': 404,
  'service-unavailable': 503,
  'invalid-credentials': 401,
  'email-taken': 409,
  'invalid-reset-code': 400,
  'invalid-claim': 400,
  'device-already-claimed': 409,
  'group-not-empty': 409,
  'invalid-invite': 400,
  'household-not-empty': 409,
  'owner-only': 403,
  'owner-cannot-leave': 409,
};

/** Stands in for an HTTP error response from the API. */
export class MockApiError extends Error {
  readonly status: number;

  constructor(
    readonly code: MockApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'MockApiError';
    this.status = HTTP_STATUS_BY_CODE[code];
  }
}

// Built once when the app starts, so times are relative to app start.
// Signing in as someone else swaps the contents (see mock-auth-api.ts).
const householdData = createMockData(new Date());
const emptyData = createEmptyMockData();

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Simulates a network round trip, then returns a copy as JSON would. */
export async function respond<Result>(produce: (data: MockData) => Result): Promise<Result> {
  const scenario = getMockScenario();
  await wait(MOCK_RESPONSE_DELAY_MS[scenario]);
  if (scenario === 'error') {
    throw new MockApiError('service-unavailable', 'Mock API: simulated server error');
  }
  const result = produce(scenario === 'empty' ? emptyData : householdData);
  // Mutations return nothing; JSON has no "undefined", so pass it through.
  return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as Result);
}

let lastMockId = 0;

/** A new ID for something the mock creates, like "tank-4". */
export function newMockId(prefix: string): string {
  lastMockId += 1;
  return `${prefix}-${lastMockId}`;
}

export function fail(code: MockApiErrorCode, what: string): never {
  throw new MockApiError(code, `Mock API: ${what}`);
}

export function notFound(what: string): never {
  return fail('not-found', `${what} not found`);
}
