export type SourceRecord = {
  url: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  retrievedAt: string;
  excerpt?: string;
  contentHash: string;
};
export type ResearchClaim = { claim: string; sourceUrls: string[]; confidence: number; inference: boolean };
export function validateClaim(claim: ResearchClaim, sources: SourceRecord[]): string[] {
  const known = new Set(sources.map((s) => s.url));
  const errors: string[] = [];
  if (!claim.claim.trim()) errors.push('claim_required');
  if (claim.confidence < 0 || claim.confidence > 1) errors.push('confidence_out_of_range');
  for (const url of claim.sourceUrls) if (!known.has(url)) errors.push(`missing_source:${url}`);
  if (!claim.inference && claim.sourceUrls.length === 0) errors.push('source_required');
  return errors;
}
