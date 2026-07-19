import { z } from 'zod';

// Shape-only UUID validation: accepts the version-0 fixture IDs used across seed data
// and .env defaults (z.uuid() would reject them under RFC 9562 version rules).
export const uuidSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, 'Invalid UUID');
export const isoDateSchema = z.iso.datetime({ offset: true }).or(z.iso.datetime());
export const jsonRecordSchema = z.record(z.string(), z.unknown());
export const dataClassificationSchema = z.enum(['public', 'internal', 'confidential', 'regulated']);
export const evidenceTypeSchema = z.enum(['observed', 'inferred', 'connected', 'founder_confirmed']);
export const actorTypeSchema = z.enum(['human', 'agent', 'service', 'system']);
export const assetTypeSchema = z.enum(['venture', 'client', 'internal']);
export const moneySchema = z.object({ amount: z.number(), currency: z.string().length(3).default('USD') });

export type DataClassification = z.infer<typeof dataClassificationSchema>;
export type EvidenceType = z.infer<typeof evidenceTypeSchema>;
export type ActorType = z.infer<typeof actorTypeSchema>;
export type AssetType = z.infer<typeof assetTypeSchema>;
