import { z } from 'zod';
import { dataClassificationSchema, jsonRecordSchema, uuidSchema } from './common.js';

export const mogulSlugSchema = z.enum([
  'musa',
  'kankou',
  'sankore',
  'griot',
  'dendi',
  'niani',
  'gbara',
  'segou',
]);

export const agentManifestSchema = z.object({
  id: z.string(),
  name: z.string(),
  ownerMogul: mogulSlugSchema,
  team: z.string(),
  purpose: z.string(),
  type: z.enum([
    'planner',
    'researcher',
    'builder',
    'operator',
    'reviewer',
    'auditor',
    'communicator',
    'specialist',
  ]),
  skills: z.array(z.string()),
  allowedModels: z.array(z.string()),
  allowedTools: z.array(z.string()),
  dataClassifications: z.array(dataClassificationSchema),
  permissions: z.array(z.string()),
  costLimitUsdPerRun: z.number().nonnegative(),
  approvalRequiredFor: z.array(z.string()),
  memoryScope: z.enum(['run', 'team', 'mogul', 'company', 'portfolio']),
  kpis: z.array(z.string()),
  metadata: jsonRecordSchema.default({}),
});

export type MogulSlug = z.infer<typeof mogulSlugSchema>;
export type AgentManifest = z.infer<typeof agentManifestSchema>;
