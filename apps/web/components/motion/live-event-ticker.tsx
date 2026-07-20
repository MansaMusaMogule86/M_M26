'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

export type TickerItem = { id: string | number };

export type LiveEventTickerProps<T extends TickerItem> = {
  /** Current items. New ids enter with a slide + fade; removed ids fade out. */
  items: readonly T[];
  renderItem: (item: T) => ReactNode;
  className?: string | undefined;
  /** Accessible name for the list. Default 'Live events'. */
  ariaLabel?: string;
};

/**
 * Vertical event ticker. AnimatePresence tracks item identity by `id`, so
 * prepending/appending to `items` animates the arrival. Reduced motion:
 * renders a static list.
 */
export function LiveEventTicker<T extends TickerItem>({
  items,
  renderItem,
  className,
  ariaLabel = 'Live events',
}: LiveEventTickerProps<T>) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <ul className={className} aria-label={ariaLabel}>
        {items.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={className} aria-label={ariaLabel}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            layout
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderItem(item)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
