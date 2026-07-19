import { describe, expect, it } from 'vitest';
import { canAssign, utilizationPct } from './index.js';
describe('capacity', () =>
  it('checks allocation', () => {
    const x = {
      workerId: 'a',
      workerType: 'agent' as const,
      capacityHours: 40,
      allocatedHours: 20,
      status: 'active' as const,
    };
    expect(utilizationPct(x)).toBe(50);
    expect(canAssign(x, 10)).toBe(true);
  }));
