import { z } from 'zod';
export const brandProfileSchema = z.object({
  name: z.string().min(1),
  positioning: z.string().min(1),
  audiences: z.array(z.string()),
  voiceTraits: z.array(z.string()),
  prohibitedClaims: z.array(z.string()).default([]),
  requiredDisclosures: z.array(z.string()).default([]),
});
export const contentBriefSchema = z.object({
  objective: z.string(),
  channel: z.string(),
  audience: z.string(),
  callToAction: z.string(),
  evidence: z.array(z.string()).default([]),
  status: z.enum(['draft', 'review', 'approved', 'scheduled', 'published']).default('draft'),
});
export function findProhibitedClaims(text: string, claims: string[]): string[] {
  const lower = text.toLowerCase();
  return claims.filter((claim) => lower.includes(claim.toLowerCase()));
}
export function contentRequiresApproval(channel: string): boolean {
  return ['press', 'public_social', 'website', 'email_campaign', 'advertising'].includes(channel);
}
