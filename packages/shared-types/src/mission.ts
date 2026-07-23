import { z } from 'zod';
import { jsonRecordSchema, uuidSchema } from './common.js';

export const executionModeSchema = z.enum([
  'advisory',
  'shadow',
  'approval_required',
  'low_risk_autonomous',
  'scheduled_autonomous',
]);

export const missionStatusSchema = z.enum([
  'draft',
  'planning',
  'awaiting_data',
  'awaiting_approval',
  'approved',
  'running',
  'blocked',
  'failed',
  'completed',
  'verified',
  'cancelled',
]);

export const createMissionSchema = z.object({
  companyId: uuidSchema,
  projectId: uuidSchema.nullable().optional(),
  intent: z.string().min(10).max(20000),
  executionMode: executionModeSchema.default('advisory'),
  requestedMoguls: z.array(z.string()).default([]),
  maxCostUsd: z.number().nonnegative().default(10),
  deadlineAt: z.string().nullable().optional(),
  context: jsonRecordSchema.default({}),
});

export const missionSchema = createMissionSchema.extend({
  id: uuidSchema,
  organizationId: uuidSchema,
  ownerUserId: uuidSchema,
  status: missionStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const missionTaskSchema = z.object({
  id: uuidSchema,
  missionId: uuidSchema,
  parentTaskId: uuidSchema.nullable(),
  title: z.string(),
  description: z.string(),
  ownerMogul: z.string(),
  assignedAgentId: uuidSchema.nullable(),
  status: z.enum(['queued', 'ready', 'running', 'blocked', 'failed', 'completed', 'verified', 'cancelled']),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
  requiresApproval: z.boolean(),
  estimatedCostUsd: z.number().nonnegative(),
  actualCostUsd: z.number().nonnegative(),
  input: jsonRecordSchema,
  output: jsonRecordSchema,
});

export type ExecutionMode = z.infer<typeof executionModeSchema>;
export type PlanningMissionStatus = z.infer<typeof missionStatusSchema>;
export type CreateMissionInput = z.infer<typeof createMissionSchema>;
export type Mission = z.infer<typeof missionSchema>;
export type MissionTask = z.infer<typeof missionTaskSchema>;
