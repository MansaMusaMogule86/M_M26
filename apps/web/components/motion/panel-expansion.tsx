'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

export type PanelExpansionProps = {
  /** Whether the panel is expanded. */
  open: boolean;
  children: ReactNode;
  className?: string | undefined;
  /** Expand/collapse duration in seconds. Default 0.35. */
  duration?: number;
};

/**
 * Animated height + opacity expand/collapse for timeline events, drawers, and
 * inline detail panels. Content stays mounted while collapsed (height 0,
 * aria-hidden). Reduced motion: instant show/hide via the `hidden` attribute.
 */
export function PanelExpansion({ open, children, className, duration = 0.35 }: PanelExpansionProps) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <div className={className} hidden={!open}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      style={{ overflow: 'hidden' }}
      initial={false}
      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
      transition={{ duration, ease: [0.32, 0.72, 0, 1] }}
      aria-hidden={!open}
    >
      {children}
    </motion.div>
  );
}
