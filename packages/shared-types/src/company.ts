import { z } from 'zod';
import { assetTypeSchema, evidenceTypeSchema, jsonRecordSchema, uuidSchema } from './common.js';

export const companySchema = z.object({
  id: uuidSchema,
  organizationId: uuidSchema,
  name: z.string().min(1),
  slug: z.string().min(1),
  websiteUrl: z.url().nullable().optional(),
  status: z.enum(['draft', 'active', 'paused', 'archived']),
  metadata: jsonRecordSchema.default({}),
});

export const projectSchema = z.object({
  id: uuidSchema,
  organizationId: uuidSchema,
  companyId: uuidSchema.nullable(),
  name: z.string().min(1),
  slug: z.string().min(1),
  assetType: assetTypeSchema,
  objective: z.string().default(''),
  status: z.enum(['idea', 'planning', 'active', 'blocked', 'maintenance', 'completed', 'archived']),
  repositoryUrl: z.url().nullable().optional(),
  deploymentUrl: z.url().nullable().optional(),
  techStack: z.array(z.string()).default([]),
});

export const twinMetricSchema = z.object({
  id: uuidSchema,
  ownerType: z.enum(['company', 'project']),
  ownerId: uuidSchema,
  key: z.string(),
  label: z.string(),
  value: z.unknown(),
  unit: z.string().nullable().optional(),
  source: z.string(),
  confidence: z.number().min(0).max(1),
  evidenceType: evidenceTypeSchema,
  freshnessAt: z.string(),
  verified: z.boolean(),
});

export type Company = z.infer<typeof companySchema>;
export type Project = z.infer<typeof projectSchema>;
export type TwinMetric = z.infer<typeof twinMetricSchema>;
