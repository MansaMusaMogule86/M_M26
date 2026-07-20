'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Fragment } from 'react';

export type TextRevealProps = {
  /** Heading copy. Use '\n' to split into masked lines. */
  text: string;
  /** Semantic tag rendered around the lines. Default 'span'. */
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string | undefined;
  /** Delay before the first line reveals, in seconds. Default 0. */
  delay?: number;
  /** Seconds between line reveals. Default 0.09. */
  stagger?: number;
  /** Animate only the first time the heading enters the viewport. Default true. */
  once?: boolean;
};

/**
 * Masked line reveal for display headings: each line slides up out of an
 * overflow mask, staggered. The full text stays available to assistive tech
 * via an aria-label, and the animated spans are aria-hidden. Reduced motion:
 * renders the plain text with line breaks.
 */
export function TextReveal({
  text,
  as: Tag = 'span',
  className,
  delay = 0,
  stagger = 0.09,
  once = true,
}: TextRevealProps) {
  const reduce = useReducedMotion();
  const lines = text.split('\n').filter((line) => line.trim().length > 0);

  if (reduce) {
    return (
      <Tag className={className}>
        {lines.map((line, index) => (
          <Fragment key={index}>
            {index > 0 ? <br /> : null}
            {line}
          </Fragment>
        ))}
      </Tag>
    );
  }

  return (
    <Tag className={className} aria-label={lines.join(' ')}>
      {lines.map((line, index) => (
        <span className="mo-mask" aria-hidden="true" key={index}>
          <motion.span
            className="mo-mask-line"
            initial={{ y: '112%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once, margin: '-10% 0px' }}
            transition={{ duration: 0.7, delay: delay + index * stagger, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
