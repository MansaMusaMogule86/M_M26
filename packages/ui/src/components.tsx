import type { ButtonHTMLAttributes, HTMLAttributes, PropsWithChildren } from 'react';

export function Card({
  children,
  className = '',
  raised = false,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement> & { raised?: boolean }>) {
  return (
    <section
      className={`mm-card${raised ? ' mm-card-raised' : ''}${className ? ` ${className}` : ''}`}
      {...props}
    >
      {children}
    </section>
  );
}

export function Button({
  children,
  className = '',
  variant = 'primary',
  ...props
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }>) {
  const variantClass = variant === 'ghost' ? ' mm-button-ghost' : '';
  return (
    <button className={`mm-button${variantClass}${className ? ` ${className}` : ''}`} {...props}>
      {children}
    </button>
  );
}

export function StatusChip({
  children,
  tone = 'neutral',
  className = '',
}: PropsWithChildren<{ tone?: 'neutral' | 'positive' | 'warning' | 'critical'; className?: string }>) {
  return <span className={`mm-chip mm-chip-${tone}${className ? ` ${className}` : ''}`}>{children}</span>;
}
