import { z } from 'zod';
import { jsonRecordSchema, uuidSchema } from './common.js';

export const workflowStepTypeSchema = z.enum([
  'sequence',
  'parallel',
  'condition',
  'approval_gate',
  'cost_gate',
  'time_gate',
  'retry',
  'fallback',
  'human_task',
  'agent_task',
  'webhook',
  'schedule',
  'event_trigger',
  'compensating_action',
]);

export const workflowStepSchema = z.object({
  id: z.string(),
  type: workflowStepTypeSchema,
  name: z.string(),
  dependsOn: z.array(z.string()).default([]),
  config: jsonRecordSchema.default({}),
});

export const workflowDefinitionSchema = z.object({
  id: uuidSchema.optional(),
  name: z.string(),
  version: z.number().int().positive(),
  ownerMogul: z.string(),
  trigger: jsonRecordSchema,
  steps: z.array(workflowStepSchema),
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;
export type WorkflowStep = z.infer<typeof workflowStepSchema>;
