import type { MogulSlug } from '@moguls/moguls';

export const auditLayers = [
  'market_position',
  'growth_engine',
  'product_experience',
  'operations_scale',
  'capital_economics',
  'governance_readiness',
] as const;

export type AuditLayer = (typeof auditLayers)[number];
export type AuditFinding = {
  layer: AuditLayer;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidenceType: 'observed' | 'inferred' | 'connected' | 'founder_confirmed';
  confidence: number;
  sourceUri?: string;
  assignedMoguls: MogulSlug[];
};

export function ownersForLayer(layer: AuditLayer): MogulSlug[] {
  switch (layer) {
    case 'market_position':
      return ['musa', 'kankou', 'griot'];
    case 'growth_engine':
      return ['kankou', 'griot'];
    case 'product_experience':
      return ['sankore'];
    case 'operations_scale':
      return ['dendi'];
    case 'capital_economics':
      return ['niani'];
    case 'governance_readiness':
      return ['gbara'];
  }
}

export function trustworthyFinding(finding: AuditFinding): boolean {
  const validConfidence = finding.confidence >= 0 && finding.confidence <= 1;
  const hasDescription = Boolean(finding.description.trim());
  const evidencePresent = finding.evidenceType !== 'inferred' || Boolean(finding.sourceUri);
  return validConfidence && hasDescription && evidencePresent;
}
