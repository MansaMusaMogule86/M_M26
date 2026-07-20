# Living Company Graph

The signature Obsidian Command Core visual: an interactive SVG map of the
mission core and the eight moguls. Pure SVG + CSS transforms — no WebGL, no
canvas, no layout thrash. Node layout is memoized per `(moguls, width)` and
the viewBox tracks the container via ResizeObserver (320px → 1600px).

```tsx
'use client';
import { CompanyGraph, type GraphMogul } from '@/components/company-graph';

<CompanyGraph
  moguls={graphMoguls}
  center={{ label: 'Portfolio Expansion', status: 'Orchestrating', progress: 0.62 }}
  onSelectMogul={(slug) => router.push(`/council/${slug}`)}
/>;
```

## API

```ts
type GraphMogul = {
  slug: string;
  name: string;
  glyph: string; // monogram inside the node
  state: 'active' | 'idle' | 'blocked' | 'approval';
  teamCount?: number;
  agentCount?: number; // satellites, max 6, active nodes only
};

type CompanyGraphProps = {
  moguls: GraphMogul[]; // arranged on an ellipse (designed for 8)
  center?: { label: string; status?: string; progress?: number }; // absent → dormant core
  onSelectMogul?: (slug: string) => void; // click / Enter / Space
  className?: string;
  renderInspector?: (mogul: GraphMogul) => ReactNode; // override the default inspector panel
};
```

## Behavior

- **States** — active: teal ring + breathing scale; idle: muted; blocked: red
  square marker; approval: gold diamond marker. Shape and color, never color alone.
- **Connections** — curved paths core ↔ node. Active connections carry
  `SignalPath` dots: teal, center → mogul for `active`; gold, mogul → center
  for `approval`. Blocked = dashed red, idle = faint static.
- **Orbital drift** — the ring rotates over 120s; nodes counter-rotate so
  glyphs and labels stay upright. Satellites orbit active nodes.
- **Progress** — `center.progress` (0..1) draws a gold arc around the core.
- **Interaction** — hover/focus emphasizes the node and its connection;
  click/Enter/Space selects (default inspector shows name, state, counts);
  Escape clears. All nodes are tabbable.
- **Accessibility** — `role="img"` with a state summary aria-label plus a
  visually-hidden list of every mogul and state.
- **Reduced motion** — drift, breathing, satellites, and signal dots all stop;
  the graph remains fully readable and operable.

Styles come from `company-graph.css` + the motion library's `motion.css`,
both imported automatically by the barrel.

Preview: `/lab/graph`.
