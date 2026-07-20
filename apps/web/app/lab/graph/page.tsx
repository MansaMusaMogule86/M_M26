import type { Metadata } from 'next';
import type { GraphMogul, GraphMogulState } from '@/components/company-graph';
import { moguls } from '@/lib/moguls';
import { GraphDemo } from './graph-demo';

export const metadata: Metadata = {
  title: 'Living Company Graph — Design Lab',
  description: 'Preview of the Living Company Graph and motion primitives. Demo data only.',
};

/* Demo states — intentionally mixed so every node treatment is visible. */
const DEMO_STATES: Record<string, GraphMogulState> = {
  musa: 'active',
  kankou: 'active',
  sankore: 'idle',
  griot: 'approval',
  dendi: 'active',
  niani: 'idle',
  gbara: 'blocked',
  segou: 'idle',
};
const DEMO_TEAMS: Record<string, number> = {
  musa: 2,
  kankou: 4,
  sankore: 5,
  griot: 3,
  dendi: 3,
  niani: 2,
  gbara: 2,
  segou: 3,
};
const DEMO_AGENTS: Record<string, number> = {
  musa: 4,
  kankou: 7,
  sankore: 0,
  griot: 5,
  dendi: 9,
  niani: 0,
  gbara: 0,
  segou: 0,
};

const graphMoguls: GraphMogul[] = moguls.map((mogul) => ({
  slug: mogul.slug,
  name: mogul.name,
  glyph: mogul.glyph,
  state: DEMO_STATES[mogul.slug] ?? 'idle',
  teamCount: DEMO_TEAMS[mogul.slug] ?? 0,
  agentCount: DEMO_AGENTS[mogul.slug] ?? 0,
}));

export default function LabGraphPage() {
  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="eyebrow">Design Lab</span>
        <h1>Living Company Graph</h1>
        <p>
          Preview of the signature company graph and the motion primitive library for the Obsidian Command
          Core. All data on this page is simulated for design review.
        </p>
        <p style={{ marginTop: 12 }}>
          <span className="status-badge status-demo">Demo data</span>
        </p>
      </header>
      <GraphDemo moguls={graphMoguls} />
    </div>
  );
}
