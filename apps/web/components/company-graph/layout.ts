import type { GraphMogul, GraphMogulState } from './types';

export type GraphSize = { width: number; height: number };

export type GraphNodeLayout = {
  mogul: GraphMogul;
  x: number;
  y: number;
};

export type GraphConnectionLayout = {
  slug: string;
  state: GraphMogulState;
  d: string;
};

export type GraphLayout = {
  size: GraphSize;
  center: { x: number; y: number; r: number };
  nodeRadius: number;
  nodes: GraphNodeLayout[];
  connections: GraphConnectionLayout[];
};

/** Container height for a given width: ~2:3 aspect, clamped for 320→1600px. */
export function graphHeightForWidth(width: number): number {
  return Math.round(Math.min(Math.max(width * 0.66, 380), 720));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Pure layout computation: core at the center, moguls on an ellipse, curved
 * quadratic connections between them. Node/glyph/text sizes stay constant in
 * px (the viewBox is sized to the measured container), so legibility does not
 * depend on container width. Memoize the result per (moguls, width).
 */
export function computeGraphLayout(moguls: readonly GraphMogul[], width: number): GraphLayout {
  const height = graphHeightForWidth(width);
  const cx = width / 2;
  const cy = height / 2;
  const centerR = Math.min(56, Math.max(40, width / 14));
  const nodeR = Math.min(30, Math.max(22, width / 26));
  const rx = Math.max(cx - nodeR - 56, centerR + nodeR + 20);
  const ry = Math.max(cy - nodeR - 46, centerR + nodeR + 20);

  const count = moguls.length;
  const nodes: GraphNodeLayout[] = moguls.map((mogul, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      mogul,
      x: round1(cx + rx * Math.cos(angle)),
      y: round1(cy + ry * Math.sin(angle)),
    };
  });

  const connections: GraphConnectionLayout[] = nodes.map((node) => {
    const dx = node.x - cx;
    const dy = node.y - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const sx = cx + ux * (centerR + 6);
    const sy = cy + uy * (centerR + 6);
    const ex = node.x - ux * (nodeR + 6);
    const ey = node.y - uy * (nodeR + 6);
    // Consistent-sign perpendicular bow gives the ring a subtle shared swirl.
    const bow = dist * 0.1;
    const qx = (sx + ex) / 2 - uy * bow;
    const qy = (sy + ey) / 2 + ux * bow;
    return {
      slug: node.mogul.slug,
      state: node.mogul.state,
      d: `M ${round1(sx)} ${round1(sy)} Q ${round1(qx)} ${round1(qy)} ${round1(ex)} ${round1(ey)}`,
    };
  });

  return {
    size: { width, height },
    center: { x: round1(cx), y: round1(cy), r: round1(centerR) },
    nodeRadius: round1(nodeR),
    nodes,
    connections,
  };
}
