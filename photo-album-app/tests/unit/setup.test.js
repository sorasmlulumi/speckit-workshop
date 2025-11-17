/**
 * Example test to verify test setup is working
 */

import { describe, it, expect } from 'vitest';

describe('Setup Verification', () => {
  it('should verify test framework is working', () => {
    expect(true).toBe(true);
  });

  it('should verify imports work correctly', () => {
    const testValue = 42;
    expect(testValue).toEqual(42);
  });
});
