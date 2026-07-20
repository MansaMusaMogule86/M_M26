'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';

export type MagneticButtonProps = {
  children: ReactNode;
  className?: string | undefined;
  /** Max displacement in px toward the pointer. Default 6. */
  strength?: number;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: (() => void) | undefined;
  ariaLabel?: string | undefined;
};

/**
 * Button with a subtle pointer-magnetic hover: the surface drifts a few px
 * toward the cursor and springs back on leave. Engages only on fine pointers
 * (`pointer: fine` via matchMedia) and is fully disabled under reduced motion.
 */
export function MagneticButton({
  children,
  className,
  strength = 6,
  type = 'button',
  disabled,
  onClick,
  ariaLabel,
}: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const getInitialFinePointer = () =>
    typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
  const [finePointer, setFinePointer] = useState(getInitialFinePointer);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const onChange = (event: MediaQueryListEvent) => setFinePointer(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });
  const enabled = !reduce && finePointer && !disabled;

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const handleMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  };

  return (
    <motion.button
      type={type}
      className={className}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </motion.button>
  );
}
