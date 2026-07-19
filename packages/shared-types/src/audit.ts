import { z } from 'zod';
import { evidenceTypeSchema, jsonRecordSchema, uuidSchema } from './common.js';

export const websiteAuditRequestSchema = z.object({
  organizationId: uuidSchema,
  companyId: uuidSchema.nullable().optional(),
  url: z.url(),
  maxPages: z.number().int().min(1).max(100).default(25),
  consentConfirmed: z.literal(true),
});

export const auditFindingSchema = z.object({
  layer: z.enum([
    'market_position',
    'growth_engine',
    'product_experience',
    'operations_scale',
    'capital_economics',
    'governance_readiness',
  ]),
  title: z.string(),
  description: z.string(),
  severity: z.enum(['info', 'low', 'medium', 'high', 'critical']),
  evidenceType: evidenceTypeSchema,
  evidence: z.array(z.object({ sourceUrl: z.url(), excerpt: z.string(), capturedAt: z.string() })),
  confidence: z.number().min(0).max(1),
  recommendedMoguls: z.array(z.string()),
  recommendedAction: z.string(),
});

export type WebsiteAuditRequest = z.infer<typeof websiteAuditRequestSchema>;
export type AuditFinding = z.infer<typeof auditFindingSchema>;
