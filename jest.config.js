// Jest runs through Expo's preset, which compiles React Native and mocks the
// native modules that Expo Go provides. See docs/adr/0004-app-test-runner.md.
/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
