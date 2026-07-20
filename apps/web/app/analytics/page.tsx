import type { Metadata } from 'next';
import { getSummary } from '@/lib/orchestrator';
import { formatDate, formatMoney } from '@/components/empire/data';
import { Notice, PageHead, StatTile } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Analytics — MOGULS OS' };

export default async function AnalyticsPage() {
  const summary = await getSummary();

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Platform"
        title="Analytics"
        description="Cost and model analytics for the operating system. The usage and cost event tables exist; no writers are wired yet, so this page shows only the live mission-control rollup."
      />

      {summary === null ? (
        <Notice muted title="Mission rollup unavailable — the orchestrator did not respond">
          The summary row is computed by the backend. Reload once the stack is running to see live numbers.
        </Notice>
      ) : (
        <section className="ep-stat-strip" aria-label="Mission control rollup">
          <StatTile label="Running missions" value={summary.running} />
          <StatTile label="Blocked missions" value={summary.blocked} />
          <StatTile label="Awaiting approval" value={summary.awaiting_approval} />
          <StatTile label="Total mission cost" value={formatMoney(summary.total_mission_cost)} />
          <StatTile label="Last activity" value={formatDate(summary.last_activity_at ?? undefined)} />
        </section>
      )}

      <section className="panel" aria-labelledby="analytics-state-title">
        <h2 className="ep-panel-title" id="analytics-state-title">
          Cost and model analytics
        </h2>
        <p className="ep-muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.7 }}>
          The <span className="ep-mono">usage_events</span> and <span className="ep-mono">cost_events</span>{' '}
          tables are provisioned, but no writers are wired yet — per-model spend, token throughput, and
          cost-per-outcome charts will render here once agent runs begin recording events. Until then this
          surface reports zero rather than drawing sample data.
        </p>
      </section>
    </div>
  );
}
