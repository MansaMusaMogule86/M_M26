import { z } from 'zod';

export const contactInputSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().default(''),
  email: z.email().nullable().optional(),
  phone: z.string().nullable().optional(),
  companyId: z.uuid().nullable().optional(),
  source: z.string().default('manual'),
  consent: z
    .object({ email: z.boolean().default(false), sms: z.boolean().default(false) })
    .default({ email: false, sms: false }),
});
export const opportunityInputSchema = z.object({
  name: z.string().min(1),
  stage: z.string().min(1),
  amount: z.number().nonnegative(),
  currency: z.string().length(3),
  probability: z.number().min(0).max(1),
  expectedCloseDate: z.iso.date().nullable().optional(),
});
export type LeadSignals = {
  fit: number;
  intent: number;
  engagement: number;
  recency: number;
  dataQuality: number;
};
export function calculateLeadScore(x: LeadSignals): number {
  return Math.round(
    Math.max(
      0,
      Math.min(
        100,
        x.fit * 0.3 + x.intent * 0.3 + x.engagement * 0.2 + x.recency * 0.1 + x.dataQuality * 0.1,
      ),
    ),
  );
}
export function weightedPipeline(amount: number, probability: number): number {
  return Number((amount * Math.max(0, Math.min(1, probability))).toFixed(2));
}
