import { describe, expect, it } from 'vitest';
import { evaluatePolicy } from './index.js';

const rules = [
  {
    id: 'deny-delete',
    description: 'Deletion requires approval',
    actionPattern: 'data.delete.*',
    effect: 'require_approval' as const,
    riskLevels: [],
    dataClassifications: [],
    conditions: {},
  },
  {
    id: 'allow-read',
    description: 'Internal reads are allowed',
    actionPattern: 'data.read.*',
    effect: 'allow' as const,
    riskLevels: ['low'] as const,
    dataClassifications: ['internal'] as const,
    conditions: {},
  },
];

describe('evaluatePolicy', () => {
  it('defaults to deny', () => {
    expect(
      evaluatePolicy(rules, {
        action: 'unknown',
        riskLevel: 'low',
        dataClassification: 'internal',
        estimatedCostUsd: 0,
        actorPermissions: [],
      }).effect,
    ).toBe('deny');
  });

  it('requires approval for destructive action', () => {
    expect(
      evaluatePolicy(rules, {
        action: 'data.delete.project',
        riskLevel: 'high',
        dataClassification: 'internal',
        estimatedCostUsd: 0,
        actorPermissions: [],
      }).effect,
    ).toBe('require_approval');
  });
});
