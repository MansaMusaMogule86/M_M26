import { describe, expect, it } from 'vitest';
import { validateClaim } from './index.js';
describe('claims', () =>
  it('requires a source', () =>
    expect(validateClaim({ claim: 'x', sourceUrls: [], confidence: 0.8, inference: false }, [])).toContain(
      'source_required',
    )));
