import type { ButtonHTMLAttributes, HTMLAttributes, PropsWithChildren } from 'react';

export function Card({
  children,
  className = '',
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <section className={`mm-card ${className}`} {...props}>
      {children}
    </section>
  );
}

export function Button({
  children,
  className = '',
  ...props
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>) {
  return (
    <button className={`mm-button ${className}`} {...props}>
      {children}
    </button>
  );
}

export function StatusChip({
  children,
  tone = 'neutral',
}: PropsWithChildren<{ tone?: 'neutral' | 'positive' | 'warning' | 'critical' }>) {
  return <span className={`mm-chip mm-chip-${tone}`}>{children}</span>;
}
