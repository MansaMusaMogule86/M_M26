import type { ReactNode } from 'react';

/** Node states: active (teal ring), idle (muted), blocked (red square), approval (gold diamond). */
export type GraphMogulState = 'active' | 'idle' | 'blocked' | 'approval';

export type GraphMogul = {
  slug: string;
  name: string;
  /** Short monogram rendered inside the node, e.g. 'Mu'. */
  glyph: string;
  state: GraphMogulState;
  teamCount?: number;
  /** Agents orbiting the node as satellites (capped at 6, active nodes only). */
  agentCount?: number;
};

export type GraphCenter = {
  /** Short mission label rendered inside the core, e.g. 'Portfolio Expansion'. */
  label: string;
  /** Secondary status line under the label. */
  status?: string;
  /** 0..1 — draws a progress ring arc around the core when set. */
  progress?: number;
};

export type CompanyGraphProps = {
  /** Mogul nodes arranged on an ellipse around the core (designed for 8). */
  moguls: GraphMogul[];
  /** Active mission core. Absent → dormant center and static faint connections. */
  center?: GraphCenter | undefined;
  /** Called with the mogul slug on click / Enter / Space. */
  onSelectMogul?: ((slug: string) => void) | undefined;
  className?: string | undefined;
  /** Override for the inspector panel. Receives the selected mogul. */
  renderInspector?: ((mogul: GraphMogul) => ReactNode) | undefined;
};
