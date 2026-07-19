export type CheckStatus = 'pending' | 'passed' | 'failed' | 'skipped';
export type ReleaseEvidence = {
  lint: CheckStatus;
  typecheck: CheckStatus;
  unitTests: CheckStatus;
  e2eTests: CheckStatus;
  securityReview: CheckStatus;
  previewDeployment: CheckStatus;
};
export type ReleaseGate = { allowed: boolean; blockers: string[]; requiresApproval: boolean };
export function evaluateRelease(evidence: ReleaseEvidence, production = false): ReleaseGate {
  const required = Object.entries(evidence)
    .filter(([, status]) => status !== 'passed')
    .map(([name]) => name);
  return {
    allowed: required.length === 0 && !production,
    blockers: production ? [...required, 'production_approval'] : required,
    requiresApproval: production,
  };
}
export function featureBranch(issueId: string, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return `feat/${issueId.toLowerCase()}-${slug}`;
}
