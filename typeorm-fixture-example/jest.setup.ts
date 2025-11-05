/**
 * Jest Global Setup File
 *
 * This file runs once before all tests.
 * Add to package.json:
 * "jest": {
 *   "setupFilesAfterEnv": ["<rootDir>/tests/jest.setup.ts"]
 * }
 */

import 'reflect-metadata' // Required for TypeORM decorators

// Increase timeout for database operations
jest.setTimeout(30000)

// Global test utilities
global.console = {
  ...console,
  // Optionally suppress console logs during tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // Uncomment above to silence console output during tests
}

// Custom matchers for better assertions
expect.extend({
  /**
   * Custom matcher to check if a number is close to another
   * Useful for floating point comparisons with money
   */
  toBeCloseTo2Decimals(received: number, expected: number) {
    const pass = Math.abs(received - expected) < 0.01
    return {
      pass,
      message: () =>
        pass
          ? `expected ${received} not to be close to ${expected}`
          : `expected ${received} to be close to ${expected} (within 0.01)`,
    }
  },

  /**
   * Custom matcher to check if an array contains an object with specific properties
   */
  toContainObjectMatching(received: any[], expected: Record<string, any>) {
    const pass = received.some((item) =>
      Object.keys(expected).every((key) => item[key] === expected[key])
    )
    return {
      pass,
      message: () =>
        pass
          ? `expected array not to contain object matching ${JSON.stringify(expected)}`
          : `expected array to contain object matching ${JSON.stringify(expected)}`,
    }
  },
})

// Augment Jest matchers type definitions
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeCloseTo2Decimals(expected: number): R
      toContainObjectMatching(expected: Record<string, any>): R
    }
  }
}

// Global error handling for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  // Don't fail tests on unhandled rejections during cleanup
  // but log them for debugging
})
