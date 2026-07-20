'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from 'framer-motion';

/**
 * Motion preferences shared with the component tree. `reducedMotion` mirrors
 * the user's `prefers-reduced-motion` media query (live-updating).
 */
export type MotionPreferences = {
  reducedMotion: boolean;
};

const MotionPreferencesContext = createContext<MotionPreferences>({ reducedMotion: false });

/** Read the motion preferences exposed by the nearest `MotionProvider`. */
export function useMotionPreferences(): MotionPreferences {
  return useContext(MotionPreferencesContext);
}

/**
 * Root provider for the motion library.
 *
 * - Loads framer-motion's `domAnimation` feature set lazily (`LazyMotion`).
 * - `MotionConfig reducedMotion="user"` makes all framer-motion transform and
 *   layout animations collapse automatically when the user prefers reduced motion.
 * - Exposes `useMotionPreferences()` so plain CSS/JS logic can branch too.
 *
 * Every primitive in this library also checks reduced motion on its own, so the
 * provider is an enhancement, not a hard requirement.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion() ?? false;
  const value = useMemo<MotionPreferences>(() => ({ reducedMotion }), [reducedMotion]);
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <MotionPreferencesContext.Provider value={value}>{children}</MotionPreferencesContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}
