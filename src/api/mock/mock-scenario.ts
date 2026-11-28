/**
 * TEMPORARY (removed in milestone 5): lets you see every screen state with
 * mock data. Start the app with EXPO_PUBLIC_MOCK_SCENARIO set to one of:
 *   normal - realistic data after a short delay (default)
 *   slow   - the same data after a long delay, to check loading states
 *   empty  - a new account with no tanks or alerts, to check empty states
 *   error  - every request fails, to check error states
 */

export const MOCK_SCENARIOS = ['normal', 'slow', 'empty', 'error'] as const;

export type MockScenario = (typeof MOCK_SCENARIOS)[number];

/** How long each mock request takes, in milliseconds, to mimic a real network. */
export const MOCK_RESPONSE_DELAY_MS: Record<MockScenario, number> = {
  normal: 500,
  slow: 4000,
  empty: 500,
  error: 800,
};

export function parseMockScenario(value: string | undefined): MockScenario {
  return MOCK_SCENARIOS.find((scenario) => scenario === value) ?? 'normal';
}

let activeScenario: MockScenario = parseMockScenario(process.env.EXPO_PUBLIC_MOCK_SCENARIO);

export function getMockScenario(): MockScenario {
  return activeScenario;
}

/** For tests and a future developer menu. */
export function setMockScenario(scenario: MockScenario): void {
  activeScenario = scenario;
}
