import { z } from 'zod';
import { dataClassificationSchema, jsonRecordSchema, uuidSchema } from './common.js';

export const modelMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string(),
});

export const modelRequestSchema = z.object({
  organizationId: uuidSchema,
  companyId: uuidSchema,
  missionId: uuidSchema.nullable().optional(),
  taskId: uuidSchema.nullable().optional(),
  agentId: z.string(),
  taskType: z.string(),
  messages: z.array(modelMessageSchema).min(1),
  dataClassification: dataClassificationSchema.default('internal'),
  quality: z.enum(['economy', 'balanced', 'high', 'critical']).default('balanced'),
  maxCostUsd: z.number().nonnegative().default(1),
  maxLatencyMs: z.number().int().positive().default(120000),
  maxOutputTokens: z.number().int().positive().default(2048),
  toolsRequired: z.array(z.string()).default([]),
  preferredProvider: z.string().nullable().optional(),
  preferredModel: z.string().nullable().optional(),
  metadata: jsonRecordSchema.default({}),
});

export const modelResponseSchema = z.object({
  provider: z.string(),
  model: z.string(),
  outputText: z.string(),
  inputTokens: z.number().int().nonnegative().nullable(),
  outputTokens: z.number().int().nonnegative().nullable(),
  latencyMs: z.number().nonnegative(),
  estimatedCostUsd: z.number().nonnegative(),
  raw: z.unknown().optional(),
});

export type ModelRequest = z.infer<typeof modelRequestSchema>;
export type ModelResponse = z.infer<typeof modelResponseSchema>;
export type ModelMessage = z.infer<typeof modelMessageSchema>;
