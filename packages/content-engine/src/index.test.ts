import { describe, expect, it } from 'vitest';
import { findProhibitedClaims } from './index.js';
describe('claim guard', () =>
  it('flags prohibited copy', () =>
    expect(findProhibitedClaims('Guaranteed results', ['guaranteed'])).toEqual(['guaranteed'])));
