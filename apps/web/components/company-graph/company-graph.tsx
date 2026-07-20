'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { SignalPath } from '../motion/signal-path';
import { computeGraphLayout, type GraphLayout, type GraphNodeLayout } from './layout';
import type { CompanyGraphProps, GraphCenter, GraphMogul, GraphMogulState } from './types';

/** Fallback coordinate width for SSR / first paint; ResizeObserver corrects it. */
const DEFAULT_WIDTH = 1000;

const SIGNAL_TONE: Record<GraphMogulState, 'active' | 'approval' | 'blocked' | 'idle'> = {
  active: 'active',
  approval: 'approval',
  blocked: 'blocked',
  idle: 'idle',
};

function buildAriaSummary(moguls: readonly GraphMogul[], center: GraphCenter | undefined): string {
  const counts: Record<GraphMogulState, number> = { active: 0, idle: 0, blocked: 0, approval: 0 };
  for (const mogul of moguls) counts[mogul.state] += 1;
  const stateSummary = (Object.entries(counts) as [GraphMogulState, number][])
    .filter(([, n]) => n > 0)
    .map(([state, n]) => `${n} ${state}`)
    .join(', ');
  const parts = [`Living company graph with ${moguls.length} moguls: ${stateSummary}`];
  if (center) {
    let core = `Mission core: ${center.label}`;
    if (center.status) core += ` (${center.status})`;
    if (center.progress !== undefined) core += `, ${Math.round(center.progress * 100)}% complete`;
    parts.push(core);
  } else {
    parts.push('Mission core dormant');
  }
  return `${parts.join('. ')}.`;
}

type GraphNodeProps = {
  node: GraphNodeLayout;
  radius: number;
  selected: boolean;
  onSelect: (slug: string) => void;
  onClear: () => void;
  onHover: (slug: string | null) => void;
};

const GraphNode = memo(function GraphNode({
  node,
  radius,
  selected,
  onSelect,
  onClear,
  onHover,
}: GraphNodeProps) {
  const { mogul, x, y } = node;
  const satellites = mogul.state === 'active' ? Math.min(Math.max(mogul.agentCount ?? 0, 0), 6) : 0;

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(mogul.slug);
    } else if (event.key === 'Escape') {
      onClear();
      event.currentTarget.blur();
    }
  };

  const ariaLabel = [
    `${mogul.name}, ${mogul.state}`,
    mogul.teamCount !== undefined ? `${mogul.teamCount} teams` : null,
    mogul.agentCount !== undefined ? `${mogul.agentCount} agents` : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <g
      className={`cg-node cg-node-${mogul.state}${selected ? ' cg-node-selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-pressed={selected}
      onClick={() => onSelect(mogul.slug)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(mogul.slug)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(mogul.slug)}
      onBlur={() => onHover(null)}
    >
      {/* Counter-rotates against the orbital drift so glyphs and labels stay upright. */}
      <g className="cg-counter" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle className="cg-focus-ring" cx={x} cy={y} r={radius + 7} />
        <g
          className={mogul.state === 'active' ? 'cg-breathe' : undefined}
          style={{ transformOrigin: `${x}px ${y}px` }}
        >
          <circle className="cg-node-ring" cx={x} cy={y} r={radius} />
          <circle className="cg-node-core" cx={x} cy={y} r={radius - 5} />
          <text className="cg-glyph" x={x} y={y} dominantBaseline="central">
            {mogul.glyph}
          </text>
        </g>
        {mogul.state === 'blocked' ? (
          <rect
            className="cg-marker cg-marker-blocked"
            x={x + radius * 0.55}
            y={y - radius * 1.2}
            width={9}
            height={9}
          />
        ) : null}
        {mogul.state === 'approval' ? (
          <rect
            className="cg-marker cg-marker-approval"
            x={x + radius * 0.55}
            y={y - radius * 1.2}
            width={9}
            height={9}
            transform={`rotate(45 ${x + radius * 0.55 + 4.5} ${y - radius * 1.2 + 4.5})`}
          />
        ) : null}
        {satellites > 0 ? (
          <g className="cg-satellites" style={{ transformOrigin: `${x}px ${y}px` }}>
            {Array.from({ length: satellites }, (_, i) => {
              const angle = (i / satellites) * Math.PI * 2;
              const orbit = radius + 13;
              return (
                <circle
                  key={i}
                  className="cg-satellite"
                  cx={x + orbit * Math.cos(angle)}
                  cy={y + orbit * Math.sin(angle)}
                  r={2.4}
                />
              );
            })}
          </g>
        ) : null}
        <text className="cg-name" x={x} y={y + radius + 20} dominantBaseline="central">
          {mogul.name}
        </text>
      </g>
    </g>
  );
});

const CoreNode = memo(function CoreNode({
  center,
  layout,
}: {
  center: GraphCenter | undefined;
  layout: GraphLayout;
}) {
  const { x, y, r } = layout.center;
  if (!center) {
    return (
      <g className="cg-core cg-core-dormant" aria-hidden="true">
        <circle className="cg-core-ring cg-core-dormant-ring" cx={x} cy={y} r={r} />
        <text className="cg-core-label" x={x} y={y} dominantBaseline="central">
          Dormant
        </text>
      </g>
    );
  }
  const progress = center.progress !== undefined ? Math.min(Math.max(center.progress, 0), 1) : undefined;
  return (
    <g className="cg-core" aria-hidden="true">
      <circle className="cg-core-halo" cx={x} cy={y} r={r + 10} />
      <circle className="cg-core-fill" cx={x} cy={y} r={r - 6} />
      <circle className="cg-core-ring" cx={x} cy={y} r={r} />
      {progress !== undefined ? (
        <circle
          className="cg-core-progress"
          cx={x}
          cy={y}
          r={r + 10}
          pathLength={1}
          strokeDasharray={`${progress} 1`}
          transform={`rotate(-90 ${x} ${y})`}
        />
      ) : null}
      <text className="cg-core-label" x={x} y={center.status ? y - 8 : y} dominantBaseline="central">
        {center.label}
      </text>
      {center.status ? (
        <text className="cg-core-status" x={x} y={y + 12} dominantBaseline="central">
          {center.status}
        </text>
      ) : null}
    </g>
  );
});

function DefaultInspector({ mogul }: { mogul: GraphMogul }) {
  const badgeTone = mogul.state === 'idle' ? '' : ` status-${mogul.state}`;
  return (
    <div className="cg-inspector-body">
      <div className="cg-inspector-head">
        <span className="cg-inspector-glyph">{mogul.glyph}</span>
        <div>
          <strong>{mogul.name}</strong>
          <span className={`status-badge${badgeTone}`}>{mogul.state}</span>
        </div>
      </div>
      <dl className="cg-inspector-stats">
        <div>
          <dt>Teams</dt>
          <dd>{mogul.teamCount ?? '—'}</dd>
        </div>
        <div>
          <dt>Agents</dt>
          <dd>{mogul.agentCount ?? '—'}</dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * Living Company Graph — the signature Obsidian Command Core visual.
 *
 * Pure SVG + CSS transforms. Mogul nodes orbit the mission core on a slow
 * 120s drift (counter-rotated so labels stay upright); active connections
 * carry SignalPath light dots (center → mogul for active missions, mogul →
 * center for approval requests). All motion collapses under reduced motion.
 */
export function CompanyGraph({
  moguls,
  center,
  onSelectMogul,
  className,
  renderInspector,
}: CompanyGraphProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const measured = Math.round(entry.contentRect.width);
      if (measured > 0) setWidth((prev) => (prev === measured ? prev : measured));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => computeGraphLayout(moguls, width), [moguls, width]);
  const summary = useMemo(() => buildAriaSummary(moguls, center), [moguls, center]);
  const selected = useMemo(
    () => moguls.find((mogul) => mogul.slug === selectedSlug) ?? null,
    [moguls, selectedSlug],
  );

  const handleSelect = useCallback(
    (slug: string) => {
      setSelectedSlug(slug);
      onSelectMogul?.(slug);
    },
    [onSelectMogul],
  );
  const handleClear = useCallback(() => setSelectedSlug(null), []);

  return (
    <div ref={wrapRef} className={['cg-wrap', className ?? ''].join(' ').trim()}>
      <svg
        className="cg-svg"
        viewBox={`0 0 ${layout.size.width} ${layout.size.height}`}
        role="img"
        aria-label={summary}
      >
        {/* Connections + mogul nodes drift as one ring; the core stays fixed. */}
        <g className="cg-orbit" style={{ transformOrigin: `${layout.center.x}px ${layout.center.y}px` }}>
          {layout.connections.map((connection, index) => {
            if (!center) {
              return <path key={connection.slug} className="cg-link-dormant" d={connection.d} fill="none" />;
            }
            const emphasized = connection.slug === hoveredSlug || connection.slug === selectedSlug;
            const signaled = connection.state === 'active' || connection.state === 'approval';
            return (
              <SignalPath
                key={connection.slug}
                d={connection.d}
                tone={SIGNAL_TONE[connection.state]}
                direction={connection.state === 'approval' ? 'reverse' : 'forward'}
                duration={3.6}
                beginOffset={-(index * 0.7)}
                showDot={signaled}
                className={emphasized ? 'cg-link-emph' : undefined}
              />
            );
          })}
          {layout.nodes.map((node) => (
            <GraphNode
              key={node.mogul.slug}
              node={node}
              radius={layout.nodeRadius}
              selected={node.mogul.slug === selectedSlug}
              onSelect={handleSelect}
              onClear={handleClear}
              onHover={setHoveredSlug}
            />
          ))}
        </g>
        <CoreNode center={center} layout={layout} />
      </svg>

      <div className="cg-inspector" aria-live="polite">
        {selected ? (
          renderInspector ? (
            renderInspector(selected)
          ) : (
            <DefaultInspector mogul={selected} />
          )
        ) : (
          <p className="cg-inspector-hint">Select a mogul node (click or Enter) to inspect it.</p>
        )}
      </div>

      {/* Screen-reader summary of every node and its state. */}
      <ul className="cg-sr-only">
        {moguls.map((mogul) => (
          <li key={mogul.slug}>{`${mogul.name}: ${mogul.state}`}</li>
        ))}
      </ul>
    </div>
  );
}
