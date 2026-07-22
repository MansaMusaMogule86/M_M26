import { moguls, type MogulSlug } from './moguls';

export interface MogulRecommendation {
  slug: MogulSlug;
  name: string;
  glyph: string;
  role: string;
  reason: string;
  confidence: number;
}

// Phase 2: Think & Suggest Moguls.
// Deterministic, explainable recommendation. Mirrors the worker planner's
// intent->capability mapping so the UI's "why" matches what actually executes.
// When model routing is enabled, this function is the single place to swap in
// a real reasoning call — the rest of the UI consumes the same shape.
const RULES: { slug: MogulSlug; keywords: RegExp; reason: string }[] = [
  {
    slug: 'sankore',
    keywords:
      /audit|build|code|repository|product|deploy|security|architecture|test|engineering|infrastructure|api/i,
    reason: 'Technical scope: product, code, security, or deployment work.',
  },
  {
    slug: 'kankou',
    keywords: /website|growth|sales|marketing|customer|pipeline|acquisition|campaign|revenue|funnel|brand/i,
    reason: 'Commercial scope: growth, acquisition, or revenue motion.',
  },
  {
    slug: 'gbara',
    keywords: /policy|permission|approval|risk|compliance|contract|governance|audit|security/i,
    reason: 'Requires governance, policy, or risk review.',
  },
  {
    slug: 'niani',
    keywords: /cost|budget|finance|pricing|revenue|runway|forecast|invoice|profit|financial/i,
    reason: 'Capital or financial impact to model.',
  },
  {
    slug: 'griot',
    keywords: /content|narrative|pr|brand|communication|message|story|creative|launch/i,
    reason: 'Narrative, communications, or launch messaging.',
  },
  {
    slug: 'dendi',
    keywords: /workflow|process|delivery|sop|operations|quality|sla|resource/i,
    reason: 'Operational delivery or process execution.',
  },
  {
    slug: 'segou',
    keywords: /team|agent|people|training|hiring|capacity|skill|workforce/i,
    reason: 'People or AI-workforce coordination.',
  },
];

export function recommendMoguls(intent: string): MogulRecommendation[] {
  const matched = RULES.filter((r) => r.keywords.test(intent));
  const picks = (matched.length ? matched : RULES.filter((r) => r.slug === 'musa')).map((r) => {
    const m = moguls.find((x) => x.slug === r.slug)!;
    return {
      slug: m.slug,
      name: m.name,
      glyph: m.glyph,
      role: m.role,
      reason: r.reason,
      confidence: 0.7 + Math.min(matched.length, 3) * 0.1,
    };
  });
  // Always anchor with Musa (strategy synthesis) if not already present.
  if (!picks.some((p) => p.slug === 'musa')) {
    const musa = moguls.find((m) => m.slug === 'musa')!;
    picks.push({
      slug: 'musa',
      name: musa.name,
      glyph: musa.glyph,
      role: musa.role,
      reason: 'Owns mission synthesis and council alignment.',
      confidence: 0.9,
    });
  }
  return picks;
}
