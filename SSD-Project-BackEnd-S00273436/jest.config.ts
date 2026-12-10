import type { Config } from 'jest';

const config: Config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/src/tests'],
    testMatch: ['**/*.test.ts'],
    moduleFileExtensions: ['ts', 'js'],
    setupFiles: ['dotenv/config'],
    slowTestThreshold: 30,
    testTimeout: 30000,
    clearMocks: true
};

export default config;