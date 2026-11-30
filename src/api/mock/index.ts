// TEMPORARY (removed in milestone 5): the mock API's public surface. Feature
// hooks import from here, so switching to the generated client is one place.
export * from './mock-api';
export * from './mock-auth-api';
export * from './mock-group-api';
export * from './mock-household-api';
export * from './mock-notification-preferences-api';
export { MockApiError, type MockApiErrorCode } from './mock-server';
export * from './mock-tank-api';
export * from './types';
