import { z } from 'zod';
import { actorTypeSchema, dataClassificationSchema, jsonRecordSchema, uuidSchema } from './common.js';

export const policyEffectSchema = z.enum(['allow', 'deny', 'require_approval']);

export const policyRuleSchema = z.object({
  id: z.string(),
  description: z.string(),
  actionPattern: z.string(),
  effect: policyEffectSchema,
  riskLevels: z.array(z.enum(['low', 'medium', 'high', 'critical'])).default([]),
  dataClassifications: z.array(dataClassificationSchema).default([]),
  maxCostUsd: z.number().nonnegative().nullable().optional(),
  conditions: jsonRecordSchema.default({}),
});

export const approvalSchema = z.object({
  id: uuidSchema,
  organizationId: uuidSchema,
  missionId: uuidSchema.nullable(),
  taskId: uuidSchema.nullable(),
  action: z.string(),
  state: z.enum(['pending', 'approved', 'rejected', 'expired', 'cancelled']),
  requestedByType: actorTypeSchema,
  requestedById: z.string(),
  requiredRole: z.string(),
  reason: z.string(),
});

export type PolicyRule = z.infer<typeof policyRuleSchema>;
export type Approval = z.infer<typeof approvalSchema>;
