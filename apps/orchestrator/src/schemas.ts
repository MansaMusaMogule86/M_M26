import { z } from 'zod';
import { missionStatusSchema } from '@moguls/shared-types';

export const listMissionsQuerySchema = z.object({
  status: missionStatusSchema.optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const listApprovalsQuerySchema = z.object({
  state: z.enum(['pending', 'approved', 'rejected', 'expired', 'cancelled']).optional(),
});

export const listMissionEventsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

export const approvalDecisionSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  reason: z.string().max(2000).optional(),
});

export type ApprovalDecisionInput = z.infer<typeof approvalDecisionSchema>;
