import { describe, expect, it } from 'vitest';
import { calculateLeadScore, weightedPipeline } from './index.js';
describe('crm maths', () => {
  it('scores and weights', () => {
    expect(calculateLeadScore({ fit: 100, intent: 100, engagement: 50, recency: 50, dataQuality: 100 })).toBe(
      85,
    );
    expect(weightedPipeline(1000, 0.5)).toBe(500);
  });
});
