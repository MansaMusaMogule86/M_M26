'use client';

import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';

export type AnimatedCounterProps = {
  /** Target number. */
  value: number;
  /** Fraction digits shown. Default 0. */
  decimals?: number;
  /** Count-up duration in seconds. Default 1.4. */
  duration?: number;
  className?: string | undefined;
};

/**
 * Counts from 0 to `value` when it scrolls into view (once). The formatted
 * final value is always present in a visually-hidden span for screen readers.
 * Reduced motion: renders the final value immediately.
 */
export function AnimatedCounter({ value, decimals = 0, duration = 1.4, className }: AnimatedCounterProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const format = useMemo(
    () =>
      new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [decimals],
  );

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduce) {
      node.textContent = format.format(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = format.format(latest);
      },
    });
    return () => controls.stop();
  }, [inView, reduce, value, duration, format]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">
        {format.format(reduce ? value : 0)}
      </span>
      <span className="mo-sr-only">{format.format(value)}</span>
    </span>
  );
}
