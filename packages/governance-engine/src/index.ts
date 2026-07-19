export * from '@moguls/permissions';
export type RiskInput = { likelihood: number; impact: number; controlEffectiveness: number };
export function residualRisk(input: RiskInput): number {
  const raw =
    Math.max(0, Math.min(1, input.likelihood)) *
    Math.max(0, Math.min(1, input.impact)) *
    (1 - Math.max(0, Math.min(1, input.controlEffectiveness)));
  return Number((raw * 100).toFixed(2));
}
export const approvalActions = [
  'deployment.production',
  'content.publish.external',
  'finance.transfer.*',
  'data.delete.*',
  'permissions.elevate',
  'contracts.accept',
  'security.controls.modify',
] as const;
export function requiresHardApproval(action: string): boolean {
  return approvalActions.some((pattern) =>
    pattern.endsWith('*') ? action.startsWith(pattern.slice(0, -1)) : action === pattern,
  );
}
