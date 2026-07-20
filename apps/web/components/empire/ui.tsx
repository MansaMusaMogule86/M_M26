import type { ReactNode } from 'react';
import '@/app/empire/empire.css';
import type { BadgeTone } from './data';

/**
 * Shared primitives for the Empire Portfolio surfaces. Importing this module
 * also pulls in `app/empire/empire.css` (the route-scoped stylesheet), so any
 * page that renders one of these components gets the `ep-` styles.
 */

export function PageHead({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
      {actions ? (
        <div className="ep-actions-row" style={{ marginTop: 16 }}>
          {actions}
        </div>
      ) : null}
    </header>
  );
}

const TONE_CLASS: Record<BadgeTone, string> = {
  active: 'status-active',
  ready: 'status-ready',
  blocked: 'status-blocked',
  approval: 'status-approval',
  live: 'status-live',
  demo: 'status-demo',
  plain: '',
};

/** Shape + label status badge; tone classes come from globals.css. */
export function StatusBadge({ tone, label }: { tone: BadgeTone; label: string }) {
  const toneClass = TONE_CLASS[tone];
  return <span className={toneClass ? `status-badge ${toneClass}` : 'status-badge'}>{label}</span>;
}

export function DemoBadge() {
  return (
    <span className="status-badge status-demo" title="Seeded demonstration data — not a live engagement">
      Demo
    </span>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="ep-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export function Notice({
  title,
  children,
  muted = false,
}: {
  title: string;
  children?: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className={muted ? 'ep-notice ep-notice-muted' : 'ep-notice'} role="status">
      <span className="ep-notice-marker" aria-hidden="true" />
      <div>
        <p>
          <strong>{title}</strong>
        </p>
        {children ? <small>{children}</small> : null}
      </div>
    </div>
  );
}

/** Honest empty state used when the orchestrator is unreachable. */
export function OfflineState({ subject }: { subject: string }) {
  return (
    <section className="empty-state">
      <strong>Backend unreachable</strong>
      <p>
        {subject} lives in the platform database and is served by the orchestrator API, which did not respond.
        Start the backend stack and reload — nothing here is fabricated to fill the gap.
      </p>
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="empty-state">
      <strong>{title}</strong>
      {children ? <p>{children}</p> : null}
    </section>
  );
}

export function DefinitionList({ rows }: { rows: Array<{ term: string; value: ReactNode }> }) {
  return (
    <dl>
      {rows.map((row) => (
        <div className="ep-kv-row" key={row.term}>
          <dt>{row.term}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const READINESS_STAGES = ['Definition', 'Architecture', 'Provisioning', 'Operational'] as const;

/** Honest readiness meter — the whole registry is at the Architecture stage. */
export function ReadinessMeter({ stage = 'Architecture' }: { stage?: string }) {
  const index = READINESS_STAGES.indexOf(stage as (typeof READINESS_STAGES)[number]);
  const current = index === -1 ? 0 : index;
  return (
    <div
      className="ep-readiness"
      role="img"
      aria-label={`Readiness stage ${current + 1} of ${READINESS_STAGES.length}: ${READINESS_STAGES[current]}`}
    >
      <div className="ep-readiness-track" aria-hidden="true">
        {READINESS_STAGES.map((label, i) => (
          <span key={label} className={i <= current ? 'ep-readiness-seg done' : 'ep-readiness-seg'} />
        ))}
      </div>
      <div className="ep-readiness-label">
        <span>
          Stage {current + 1} of {READINESS_STAGES.length} — <strong>{READINESS_STAGES[current]}</strong>
        </span>
        <span>Not yet operational</span>
      </div>
    </div>
  );
}
