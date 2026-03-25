import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: { module: 'commonjs' } }],
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@unforgettable/shared(.*)$': '<rootDir>/../../packages/shared/src$1',
    '^@unforgettable/search(.*)$': '<rootDir>/../../packages/search/src$1',
  },
  testMatch: ['**/__integration__/**/*.test.ts'],
  globalSetup: './__integration__/setup.ts',
  globalTeardown: './__integration__/teardown.ts',
  testTimeout: 30_000,
};

export default config;
