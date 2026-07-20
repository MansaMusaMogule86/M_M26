/**
 * Motion primitives for the Obsidian Command Core design system.
 *
 * All components are client components and honor `prefers-reduced-motion`
 * (checked in JS via framer-motion's `useReducedMotion`, not only in CSS).
 * Wrap the tree in `MotionProvider` for lazy framer-motion features and the
 * shared `useMotionPreferences()` context; primitives also work without it.
 *
 * Styles: importing this barrel pulls in `motion.css` automatically.
 */
import './motion.css';

export { MotionProvider, useMotionPreferences } from './motion-provider';
export type { MotionPreferences } from './motion-provider';

export { PageTransition } from './page-transition';
export type { PageTransitionProps } from './page-transition';

export { StaggerReveal } from './stagger-reveal';
export type { StaggerRevealProps } from './stagger-reveal';

export { TextReveal } from './text-reveal';
export type { TextRevealProps } from './text-reveal';

export { AnimatedCounter } from './animated-counter';
export type { AnimatedCounterProps } from './animated-counter';

export { PulseIndicator } from './pulse-indicator';
export type { PulseIndicatorProps, PulseTone } from './pulse-indicator';

export { PanelExpansion } from './panel-expansion';
export type { PanelExpansionProps } from './panel-expansion';

export { LiveEventTicker } from './live-event-ticker';
export type { LiveEventTickerProps, TickerItem } from './live-event-ticker';

export { SignalPath } from './signal-path';
export type { SignalPathProps, SignalTone } from './signal-path';

export { MagneticButton } from './magnetic-button';
export type { MagneticButtonProps } from './magnetic-button';
