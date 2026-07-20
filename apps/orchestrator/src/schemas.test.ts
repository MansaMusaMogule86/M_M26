import { describe, expect, it } from 'vitest';
import { approvalDecisionSchema, listMissionsQuerySchema } from './schemas.js';

describe('approvalDecisionSchema', () => {
  it('accepts an approved decision with a reason', () => {
    const parsed = approvalDecisionSchema.parse({ decision: 'approved', reason: 'Plan reviewed.' });
    expect(parsed.decision).toBe('approved');
    expect(parsed.reason).toBe('Plan reviewed.');
  });

  it('accepts a rejection without a reason', () => {
    const parsed = approvalDecisionSchema.parse({ decision: 'rejected' });
    expect(parsed.decision).toBe('rejected');
    expect(parsed.reason).toBeUndefined();
  });

  it('rejects unknown decisions', () => {
    expect(() => approvalDecisionSchema.parse({ decision: 'maybe' })).toThrow();
  });
});

describe('listMissionsQuerySchema', () => {
  it('applies the default limit', () => {
    expect(listMissionsQuerySchema.parse({}).limit).toBe(50);
  });

  it('coerces a string limit and accepts a valid status', () => {
    const parsed = listMissionsQuerySchema.parse({ status: 'awaiting_approval', limit: '25' });
    expect(parsed.status).toBe('awaiting_approval');
    expect(parsed.limit).toBe(25);
  });

  it('rejects an invalid status', () => {
    expect(() => listMissionsQuerySchema.parse({ status: 'queued' })).toThrow();
  });
});
