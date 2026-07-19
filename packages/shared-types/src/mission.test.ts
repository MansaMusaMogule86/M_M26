import { describe, expect, it } from 'vitest';
import { createMissionSchema } from './mission.js';

describe('createMissionSchema', () => {
  it('applies safe defaults', () => {
    const parsed = createMissionSchema.parse({
      companyId: '00000000-0000-0000-0000-000000000101',
      intent: 'Audit the project and prepare an approved remediation plan.',
    });
    expect(parsed.executionMode).toBe('advisory');
    expect(parsed.maxCostUsd).toBe(10);
  });
});
