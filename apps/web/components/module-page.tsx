import type { ReactNode } from 'react';
export function ModulePage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      {children ?? (
        <section className="empty-state">
          <strong>Module foundation ready</strong>
          <p>Connect the relevant data sources and workflows to activate this surface.</p>
        </section>
      )}
    </div>
  );
}
