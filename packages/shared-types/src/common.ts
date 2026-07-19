import { z } from 'zod';

export const uuidSchema = z.uuid();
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
