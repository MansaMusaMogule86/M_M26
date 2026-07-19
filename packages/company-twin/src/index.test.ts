import { describe, expect, it } from 'vitest';
import { compositeScore } from './index.js';
describe('compositeScore', () =>
  it('discloses missing metrics', () => {
    const x = compositeScore(
      [
        {
          key: 'data',
          value: 80,
          weight: 1,
          confidence: 0.8,
          verified: true,
          source: 'x',
          freshnessAt: new Date().toISOString(),
          provenance: 'connected',
        },
      ],
      ['data', 'security'],
    );
    expect(x.score).toBe(80);
    expect(x.missing).toEqual(['security']);
  }));
