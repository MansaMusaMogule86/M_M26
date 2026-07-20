import type { Metadata } from 'next';
import Link from 'next/link';
import { listMoguls } from '@/lib/orchestrator';
import { moguls } from '@/lib/moguls';
import { asNumber, asString } from '@/components/empire/data';
import { Notice, PageHead, ReadinessMeter } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Moguls — MOGULS OS' };

export default async function MogulsPage() {
  const result = await listMoguls();
  const apiMoguls = result?.moguls ?? [];

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Mogul Command"
        title="Moguls"
        description="The eight founding Moguls and their domains. Every Mogul is at the Architecture readiness stage — none are operational yet, and no card below claims otherwise."
      />

      {result === null ? (
        <Notice muted title="Live registry counts unavailable — the orchestrator did not respond">
          Team and agent counts show as — while the backend is unreachable. The codename registry itself is
          part of the application and always renders.
        </Notice>
      ) : null}

      <div className="mogul-grid">
        {moguls.map((mogul) => {
          const api = apiMoguls.find(
            (entry) => asString(entry.slug)?.toLowerCase() === mogul.slug || entry.name === mogul.name,
          );
          const teamCount = asNumber(api?.team_count);
          const agentCount = asNumber(api?.agent_count);
          return (
            <article className="ep-mogul-card" key={mogul.slug} aria-label={`Mogul: ${mogul.name}`}>
              <div className="ep-mogul-head">
                <span className="mogul-glyph" aria-hidden="true">
                  {mogul.glyph}
                </span>
                <div>
                  <h3>{mogul.name}</h3>
                  <p>{mogul.role}</p>
                </div>
              </div>
              <p className="ep-mogul-summary">{mogul.summary}</p>
              <ReadinessMeter />
              <dl>
                <div className="ep-kv-row">
                  <dt>Teams</dt>
                  <dd>{teamCount !== undefined ? teamCount : '—'}</dd>
                </div>
                <div className="ep-kv-row">
                  <dt>Agents</dt>
                  <dd>{agentCount !== undefined ? agentCount : '—'}</dd>
                </div>
              </dl>
              <p className="ep-limitation">Known limitation: model routing awaiting provider credentials.</p>
              <div className="ep-card-actions">
                <span className="ep-next-action">Next: wire provider credentials</span>
                <Link
                  className="ep-text-link"
                  href={`/moguls/${mogul.slug}`}
                  aria-label={`Open ${mogul.name} workspace`}
                >
                  Open
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
