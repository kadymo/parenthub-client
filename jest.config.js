const config = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'jest-environment-jsdom',
  setupFiles: ['<rootDir>/jest.setup-env.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(svg|png|jpg|jpeg|gif|webp|avif|ico|bmp)$':
      '<rootDir>/__mocks__/fileMock.cjs',

    '@/services/monitoring/logger/logger\\.service':
      '<rootDir>/__mocks__/logger.mock.ts',
    '@/services/api/api\\.service': '<rootDir>/__mocks__/api.mock.ts',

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
        tsconfig: 'tsconfig.json',
        useESM: true,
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
    '!app/entry.client.tsx',
    '!app/entry.server.tsx',
    '!app/root.tsx',
  ],

  coverageReporters: ['lcov', 'text', 'text-summary', 'cobertura', 'html'],
  coverageDirectory: 'coverage',

  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputDirectory: 'reports/junit',
        outputName: 'junit.xml',
        classNameTemplate: '{classname}',
        titleTemplate: '{title}',
        ancestorSeparator: ' › ',
        usePathForSuiteName: true,
      },
    ],
  ],

  testMatch: [
    '<rootDir>/tests/**/*.test.{ts,tsx}',
    '<rootDir>/tests/**/*.spec.{ts,tsx}',
    '<rootDir>/app/**/*.test.{ts,tsx}',
    '<rootDir>/app/**/*.spec.{ts,tsx}',
  ],

  testPathIgnorePatterns: ['/node_modules/', '/build/', '/dist/', '/.cache/'],

  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

  testTimeout: 10000,

  cacheDirectory: '.jest-cache',

  clearMocks: true,
  resetMocks: false,
  restoreMocks: false,

  verbose: false,

  testEnvironmentOptions: {
    url: 'http://localhost:3000',
  },
};

export default config;
