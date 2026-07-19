import type { MogulSlug } from '@moguls/moguls';

export type StrategicSignal = { key: string; value: number; confidence: number; source: string };
export type ProjectPriorityInput = {
  projectId: string;
  revenuePotential: number;
  strategicFit: number;
  urgency: number;
  risk: number;
  effort: number;
};

export function scoreProject(input: ProjectPriorityInput): number {
  const positive = input.revenuePotential * 0.25 + input.strategicFit * 0.3 + input.urgency * 0.2;
  const negative = input.risk * 0.15 + input.effort * 0.1;
  return Math.max(0, Math.min(100, Number((positive - negative).toFixed(2))));
}

export function selectMoguls(intent: string): MogulSlug[] {
  const text = intent.toLowerCase();
  const selected = new Set<MogulSlug>(['musa', 'gbara']);
  if (/growth|sales|lead|customer|marketing|conversion|partnership/.test(text)) selected.add('kankou');
  if (/build|code|product|repository|deploy|architecture|bug/.test(text)) selected.add('sankore');
  if (/brand|content|press|social|narrative|reputation/.test(text)) selected.add('griot');
  if (/workflow|process|delivery|operations|onboard|sla/.test(text)) selected.add('dendi');
  if (/revenue|cost|runway|budget|invoice|profit|pricing|monetiz/.test(text)) selected.add('niani');
  if (/hire|people|agent|skill|capacity|culture/.test(text)) selected.add('segou');
  return [...selected];
}
