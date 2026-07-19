import { describe, expect, it } from 'vitest';
import { requiresHardApproval, residualRisk } from './index.js';
describe('governance', () => {
  it('forces production approval', () => expect(requiresHardApproval('deployment.production')).toBe(true));
  it('calculates risk', () =>
    expect(residualRisk({ likelihood: 1, impact: 1, controlEffectiveness: 0.4 })).toBe(60));
});
