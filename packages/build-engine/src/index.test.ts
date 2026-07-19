import { describe, expect, it } from 'vitest';
import { evaluateRelease, featureBranch } from './index.js';
describe('release gate', () => {
  it('requires approval for production', () => {
    const all = 'passed' as const;
    expect(
      evaluateRelease(
        {
          lint: all,
          typecheck: all,
          unitTests: all,
          e2eTests: all,
          securityReview: all,
          previewDeployment: all,
        },
        true,
      ).requiresApproval,
    ).toBe(true);
  });
  it('normalizes branch names', () =>
    expect(featureBranch('ISS-42', 'Fix Login Flow')).toBe('feat/iss-42-fix-login-flow'));
});
