# Motion primitives

Framer-motion based primitives for the Obsidian Command Core design system.
All components are client components and honor `prefers-reduced-motion` in JS
(via `useReducedMotion`), not only via the global CSS guard. Styles come from
`motion.css`, which is imported automatically by the barrel.

```tsx
import { MotionProvider, PageTransition, AnimatedCounter } from '@/components/motion';
```

## Components

| Component                           | Props                                                                                                                                                                           | Notes                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MotionProvider`                    | `children`                                                                                                                                                                      | LazyMotion (domAnimation) + `MotionConfig reducedMotion="user"` + `useMotionPreferences()` context. Optional enhancement; primitives work without it. |
| `PageTransition`                    | `children`, `className?`, `distance?` (14), `duration?` (0.5), `delay?` (0)                                                                                                     | Fade + rise on mount. Wrap page bodies.                                                                                                               |
| `StaggerReveal`                     | `children`, `className?`, `itemClassName?`, `stagger?` (0.08), `delay?`, `distance?` (16), `once?` (true)                                                                       | Each direct child is wrapped and revealed in-view with stagger.                                                                                       |
| `TextReveal`                        | `text` (split lines with `\n`), `as?` (`h1/h2/h3/p/span`), `className?`, `delay?`, `stagger?` (0.09), `once?`                                                                   | Masked line reveal for display headings.                                                                                                              |
| `AnimatedCounter`                   | `value`, `decimals?` (0), `duration?` (1.4), `className?`                                                                                                                       | Count-up on in-view; reduced motion renders the final value. Final value is always present for screen readers.                                        |
| `PulseIndicator`                    | `tone` (`active/ready/blocked/approval/live/demo`), `label` (required, becomes aria-label), `className?`                                                                        | Shape + color: circles flow, square = blocked, diamond = approval, hollow = demo. Only `live` pulses.                                                 |
| `PanelExpansion`                    | `open`, `children`, `className?`, `duration?` (0.35)                                                                                                                            | Animated height/opacity expand-collapse for timeline events and drawers.                                                                              |
| `LiveEventTicker<T extends { id }>` | `items: readonly T[]`, `renderItem(item)`, `className?`, `ariaLabel?`                                                                                                           | Vertical ticker; new ids slide + fade in via AnimatePresence. Reduced motion: static list.                                                            |
| `SignalPath`                        | `d`, `tone?` (`active/ready/blocked/approval/idle`), `duration?` (3.2), `direction?` (`forward/reverse`), `showDot?` (true), `dotRadius?` (3), `beginOffset?` (0), `className?` | Renders a `<g>`; place inside an `<svg>`. SMIL dot travel, zero JS per frame. Reduced motion: static faint path.                                      |
| `MagneticButton`                    | `children`, `className?`, `strength?` (6px), `type?`, `disabled?`, `onClick?`, `ariaLabel?`                                                                                     | Pointer-magnetic hover; fine pointers only (`pointer: fine`), off under reduced motion.                                                               |

Reduced-motion behavior is per-component: animated variants are replaced by
instant/static equivalents, never by missing content.

Preview: `/lab/graph`.
