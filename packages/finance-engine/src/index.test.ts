import { describe, expect, it } from 'vitest';
import { grossMarginPct, runwayMonths } from './index.js';
describe('finance', () => {
  it('calculates margin and runway', () => {
    expect(
      grossMarginPct({
        contractValue: 1000,
        revenueReceived: 1000,
        outstanding: 0,
        modelCost: 50,
        infrastructureCost: 50,
        humanCost: 300,
        otherCost: 100,
      }),
    ).toBe(50);
    expect(runwayMonths(12000, 1000)).toBe(12);
  });
});
