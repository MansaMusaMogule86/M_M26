'use client';

import { useReducedMotion } from 'framer-motion';

/**
 * Status tones. Shape carries meaning (never color alone):
 * active/ready/live = circle, blocked = square, approval = diamond, demo = hollow.
 */
export type PulseTone = 'active' | 'ready' | 'blocked' | 'approval' | 'live' | 'demo';

export type PulseIndicatorProps = {
  tone: PulseTone;
  /** Accessible description of what the dot reports, e.g. 'CRM sync live'. Required. */
  label: string;
  className?: string | undefined;
};

/**
 * Status dot. Only `live` pulses (disabled under reduced motion); every other
 * tone is static. Always paired with an aria-label.
 */
export function PulseIndicator({ tone, label, className }: PulseIndicatorProps) {
  const reduce = useReducedMotion();
  const pulsing = tone === 'live' && !reduce;
  const classes = ['mo-pulse', `mo-pulse-${tone}`, pulsing ? 'mo-pulse-pulsing' : '', className ?? '']
    .join(' ')
    .trim();
  return <span className={classes} role="img" aria-label={label} />;
}
