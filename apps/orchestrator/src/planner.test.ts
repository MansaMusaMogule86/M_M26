import { describe, expect, it } from 'vitest';
import { deterministicPlan } from './planner.js';
describe('deterministicPlan', () => {
  it('selects Sankore for a repository audit', () => {
    expect(deterministicPlan('Audit the repository').some((t) => t.mogul === 'sankore')).toBe(true);
  });
});
