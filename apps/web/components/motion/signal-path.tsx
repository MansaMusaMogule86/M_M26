'use client';

import { useReducedMotion } from 'framer-motion';
import { useId } from 'react';

/** Signal tones: teal/green/gold/red for states, muted for idle paths. */
export type SignalTone = 'active' | 'ready' | 'blocked' | 'approval' | 'idle';

export type SignalPathProps = {
  /** SVG path data (`d`) the dot travels along. */
  d: string;
  tone?: SignalTone;
  /** Seconds for one full traversal. Default 3.2. */
  duration?: number;
  /** Travel direction along the path. Default 'forward' (start → end of `d`). */
  direction?: 'forward' | 'reverse';
  /** Show the traveling light dot. Default true. False renders a static faint path. */
  showDot?: boolean;
  /** Dot radius in user units. Default 3. */
  dotRadius?: number;
  /** Start offset in seconds (negative starts mid-flight) to desync multiple signals. Default 0. */
  beginOffset?: number;
  className?: string | undefined;
};

/**
 * SVG path with a traveling light dot, used for connections in living diagrams.
 * Renders a `<g>` and must be placed inside an `<svg>`. Dot motion is SMIL
 * (`animateMotion`), so it costs no JS per frame. Reduced motion: renders only
 * the static faint path.
 */
export function SignalPath({
  d,
  tone = 'active',
  duration = 3.2,
  direction = 'forward',
  showDot = true,
  dotRadius = 3,
  beginOffset = 0,
  className,
}: SignalPathProps) {
  const reduce = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const pathId = `mo-signal-${id}`;
  const classes = ['mo-signal', className ?? ''].join(' ').trim();

  return (
    <g className={classes} aria-hidden="true">
      <path id={pathId} className={`mo-signal-path mo-signal-${tone}`} d={d} fill="none" />
      {showDot && !reduce ? (
        <circle className={`mo-signal-dot mo-signal-dot-${tone}`} r={dotRadius}>
          <animateMotion
            dur={`${duration}s`}
            begin={`${beginOffset}s`}
            repeatCount="indefinite"
            calcMode="linear"
            keyPoints={direction === 'reverse' ? '1;0' : '0;1'}
            keyTimes="0;1"
          >
            <mpath href={`#${pathId}`} />
          </animateMotion>
        </circle>
      ) : null}
    </g>
  );
}
