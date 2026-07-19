export type Provenance = 'observed' | 'inferred' | 'connected' | 'founder_confirmed';
export type TwinMetric = {
  key: string;
  value: number;
  weight: number;
  confidence: number;
  verified: boolean;
  source: string;
  freshnessAt: string;
  provenance: Provenance;
};
export type CompositeScore = { score: number; confidence: number; coverage: number; missing: string[] };
export function compositeScore(metrics: TwinMetric[], requiredKeys: string[]): CompositeScore {
  const usable = metrics.filter((m) => m.weight > 0);
  const denominator = usable.reduce((s, m) => s + m.weight, 0);
  const weighted = usable.reduce((s, m) => s + m.value * m.weight, 0);
  const confidenceWeight = usable.reduce((s, m) => s + m.confidence * m.weight, 0);
  const present = new Set(usable.map((m) => m.key));
  const missing = requiredKeys.filter((key) => !present.has(key));
  return {
    score: denominator ? Number((weighted / denominator).toFixed(2)) : 0,
    confidence: denominator ? Number((confidenceWeight / denominator).toFixed(4)) : 0,
    coverage: requiredKeys.length
      ? Number((((requiredKeys.length - missing.length) / requiredKeys.length) * 100).toFixed(2))
      : 100,
    missing,
  };
}
export function isFresh(freshnessAt: string, maxAgeHours: number, now = new Date()): boolean {
  return now.getTime() - new Date(freshnessAt).getTime() <= maxAgeHours * 3_600_000;
}
