/** @type {import('jest').Config} */
const config = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'jest-environment-jsdom',
  setupFiles: ['<rootDir>/jest.setup-env.ts'],
  setupFilesAfterEnv: [],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(svg|png|jpg|jpeg|gif|webp|avif|ico|bmp)$':
      '<rootDir>/__mocks__/fileMock.cjs',
    '@/services/monitoring/logger/logger\\.service':
      '<rootDir>/__mocks__/logger.mock.ts',
    '@/services/api/api\\.service': '<rootDir>/__mocks__/api.mock.ts',
    '@/context/websocket\\.context': '<rootDir>/__mocks__/websocket.mock.ts',
    '^~/(.*)$': '<rootDir>/app/$1',
    '^@/(.*)$': '<rootDir>/app/$1',
    '^@components/(.*)$': '<rootDir>/app/components/$1',
    '^@pages/(.*)$': '<rootDir>/app/pages/$1',
    '^@features/(.*)$': '<rootDir>/app/features/$1',
    '^@services/(.*)$': '<rootDir>/app/services/$1',
    '^@hooks/(.*)$': '<rootDir>/app/hooks/$1',
    '^@context/(.*)$': '<rootDir>/app/context/$1',
    '^@types/(.*)$': '<rootDir>/app/types/$1',
    '^@utils/(.*)$': '<rootDir>/app/utils/$1',
    '^@layouts/(.*)$': '<rootDir>/app/layouts/$1',
    '^@assets/(.*)$': '<rootDir>/app/assets/$1',
    '^@mocks/(.*)$': '<rootDir>/__mocks__/$1',
  },
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.jest.json',
        useESM: true,
        diagnostics: false,
      },
    ],
  },
  collectCoverage: true,
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    '!app/**/*.d.ts',
    '!app/**/index.{ts,tsx}',
    '!app/**/*.test.{ts,tsx}',
    '!app/**/*.spec.{ts,tsx}',
    '!app/**/__mocks__/**',
    '!app/**/__tests__/**',
  ],
  coverageReporters: ['lcov', 'text', 'text-summary', 'cobertura', 'html'],
  coverageDirectory: 'coverage',
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: '.',
        outputName: 'junit.xml',
      },
    ],
  ],
  testMatch: ['**/tests/**/*.test.{ts,tsx}', '**/tests/**/*.spec.{ts,tsx}'],
  testPathIgnorePatterns: ['/node_modules/', '/build/', '/dist/'],
  cacheDirectory: '.jest-cache',
  clearMocks: true,
  testTimeout: 10000,
};

export default config;
