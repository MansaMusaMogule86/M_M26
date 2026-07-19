import { z } from 'zod';
export const foundryManifestSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  assetType: z.enum([
    'component',
    'module',
    'agent',
    'skill',
    'workflow',
    'integration',
    'template',
    'automation',
    'policy',
    'test_pack',
  ]),
  description: z.string().min(1),
  inputs: z.record(z.string(), z.unknown()).default({}),
  outputs: z.record(z.string(), z.unknown()).default({}),
  permissions: z.array(z.string()).default([]),
  sideEffects: z.array(z.string()).default([]),
  estimatedCostUsd: z.number().nonnegative().default(0),
  securityReview: z.enum(['pending', 'passed', 'failed']).default('pending'),
  qualityReview: z.enum(['pending', 'passed', 'failed']).default('pending'),
  sourceProjectId: z.uuid().optional(),
});
export type FoundryManifest = z.infer<typeof foundryManifestSchema>;
export function canPublish(x: FoundryManifest): boolean {
  return x.securityReview === 'passed' && x.qualityReview === 'passed';
}
