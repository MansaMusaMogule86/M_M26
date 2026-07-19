import { z } from 'zod';
import { uuidSchema } from './common.js';

export const projectEconomicsSchema = z.object({
  projectId: uuidSchema,
  currency: z.string().length(3).default('USD'),
  contractValue: z.number().nonnegative(),
  revenueReceived: z.number().nonnegative(),
  outstandingAmount: z.number().nonnegative(),
  recurringRevenueMonthly: z.number().nonnegative(),
  infrastructureCostMonthly: z.number().nonnegative(),
  modelCostMonthly: z.number().nonnegative(),
  humanCostMonthly: z.number().nonnegative(),
  grossMarginPct: z.number().nullable(),
  verifiedAt: z.string().nullable(),
});

export type ProjectEconomics = z.infer<typeof projectEconomicsSchema>;
