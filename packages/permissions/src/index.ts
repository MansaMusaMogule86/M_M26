import type { DataClassification, PolicyRule } from '@moguls/shared-types';

export type PolicyContext = {
  action: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  dataClassification: DataClassification;
  estimatedCostUsd: number;
  actorPermissions: string[];
};

export type PolicyDecision = {
  effect: 'allow' | 'deny' | 'require_approval';
  matchedRuleId: string | null;
  reason: string;
};

function wildcardMatch(pattern: string, value: string): boolean {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replaceAll('*', '.*');
  return new RegExp(`^${escaped}$`).test(value);
}

export function evaluatePolicy(rules: PolicyRule[], context: PolicyContext): PolicyDecision {
  const ordered = [...rules].sort((a, b) => {
    const rank = { deny: 0, require_approval: 1, allow: 2 } as const;
    return rank[a.effect] - rank[b.effect];
  });

  for (const rule of ordered) {
    if (!wildcardMatch(rule.actionPattern, context.action)) continue;
    if (rule.riskLevels.length > 0 && !rule.riskLevels.includes(context.riskLevel)) continue;
    if (
      rule.dataClassifications.length > 0 &&
      !rule.dataClassifications.includes(context.dataClassification)
    ) continue;
    if (rule.maxCostUsd != null && context.estimatedCostUsd > rule.maxCostUsd) continue;
    return { effect: rule.effect, matchedRuleId: rule.id, reason: rule.description };
  }

  return {
    effect: 'deny',
    matchedRuleId: null,
    reason: 'Default deny: no policy allowed this action.',
  };
}
