export type KnowledgeEvidence = {
  uri: string;
  title: string;
  retrievedAt: string;
  publishedAt?: string;
  quote?: string;
  confidence: number;
};
export type KnowledgeItem = {
  id: string;
  title: string;
  summary: string;
  content: string;
  classification: 'public' | 'internal' | 'confidential' | 'regulated';
  freshnessAt: string;
  evidence: KnowledgeEvidence[];
};
export function rankKnowledge(queryTokens: string[], item: KnowledgeItem): number {
  const haystack = `${item.title} ${item.summary} ${item.content}`.toLowerCase();
  const hits = queryTokens.filter((token) => haystack.includes(token.toLowerCase())).length;
  const evidenceConfidence = item.evidence.length
    ? item.evidence.reduce((s, e) => s + e.confidence, 0) / item.evidence.length
    : 0.25;
  return Number((hits * 10 + evidenceConfidence * 5).toFixed(2));
}
