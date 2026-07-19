import { describe, expect, it } from 'vitest';
import { rankKnowledge } from './index.js';
describe('rankKnowledge', () =>
  it('ranks matching items higher', () =>
    expect(
      rankKnowledge(['security'], {
        id: '1',
        title: 'Security',
        summary: '',
        content: '',
        classification: 'internal',
        freshnessAt: new Date().toISOString(),
        evidence: [],
      }),
    ).toBeGreaterThan(0)));
