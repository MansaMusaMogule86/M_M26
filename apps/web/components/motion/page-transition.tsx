'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

export type PageTransitionProps = {
  children: ReactNode;
  className?: string | undefined;
  /** Rise distance in px. Default 14. */
  distance?: number;
  /** Entrance duration in seconds. Default 0.5. */
  duration?: number;
  /** Entrance delay in seconds. Default 0. */
  delay?: number;
};

/**
 * Subtle fade + rise for route content. Mount it once per page around the
 * page body. Reduced motion: renders a plain wrapper with no animation.
 */
export function PageTransition({
  children,
  className,
  distance = 14,
  duration = 0.5,
  delay = 0,
}: PageTransitionProps) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
