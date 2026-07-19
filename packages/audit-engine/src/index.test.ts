import { describe, expect, it } from 'vitest';
import { ownersForLayer } from './index.js';
describe('audit routing', () =>
  it('assigns governance to Gbara', () => expect(ownersForLayer('governance_readiness')).toEqual(['gbara'])));
