import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: { module: 'commonjs', moduleResolution: 'node' },
        useESM: false,
      },
    ],
  },
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^@unforgettable/shared(.*)$': '<rootDir>/../shared/src$1',
  },
  testMatch: ['**/src/__tests__/**/*.test.ts'],
};

export default config;
