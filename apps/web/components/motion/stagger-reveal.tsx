'use client';

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Children, type ReactNode } from 'react';

export type StaggerRevealProps = {
  children: ReactNode;
  className?: string | undefined;
  /** Class applied to each wrapped child. */
  itemClassName?: string | undefined;
  /** Seconds between child reveals. Default 0.08. */
  stagger?: number;
  /** Initial delay in seconds. Default 0. */
  delay?: number;
  /** Rise distance in px per child. Default 16. */
  distance?: number;
  /** Animate only the first time the block enters the viewport. Default true. */
  once?: boolean;
};

/**
 * Staggers the reveal of its direct children when the block scrolls into view.
 * Each child is wrapped in a div carrying the item variant. Reduced motion:
 * renders a plain, fully visible wrapper.
 */
export function StaggerReveal({
  children,
  className,
  itemClassName,
  stagger = 0.08,
  delay = 0,
  distance = 16,
  once = true,
}: StaggerRevealProps) {
  const reduce = useReducedMotion();
  const items = Children.toArray(children);

  if (reduce) {
    return (
      <div className={className}>
        {items.map((child, index) => (
          <div className={itemClassName} key={index}>
            {child}
          </div>
        ))}
      </div>
    );
  }

  const container: Variants = {
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: distance },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: '-8% 0px' }}
    >
      {items.map((child, index) => (
        <motion.div className={itemClassName} variants={item} key={index}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
