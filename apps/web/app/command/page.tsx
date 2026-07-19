import { MetricCard } from '@/components/metric-card';
import { MissionCommand } from '@/components/mission-command';
import { ModulePage } from '@/components/module-page';

export default function MissionControl() {
  return (
    <ModulePage
      eyebrow="Mansa Command"
      title="Mission Control"
      description="See missions, approvals, agents, model spend, deployments, risk, and verified commercial outcomes from one governed surface."
    >
      <div className="metric-grid">
        <MetricCard label="Active missions" value="0" detail="Connect the orchestrator to activate" />
        <MetricCard label="Pending approvals" value="0" detail="Gbara policy queue" tone="warning" />
        <MetricCard label="Running agents" value="0" detail="Segou workforce registry" />
        <MetricCard label="Verified outcomes" value="0" detail="North-star result" tone="positive" />
      </div>
      <MissionCommand />
      <div className="grid-2">
        <section className="panel">
          <h2>Execution stream</h2>
          <div className="activity-list">
            {[
              'Portfolio imported',
              'Mogul registry seeded',
              'Policy engine initialized',
              'Model routes awaiting credentials',
            ].map((x, i) => (
              <div className="activity" key={x}>
                <span>System</span>
                <strong>{x}</strong>
                <time>{i + 1}m</time>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Trust boundary</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
            The current foundation starts in shadow mode. Production deploys, financial transfers, external
            publication, deletion, and permission elevation require approval.
          </p>
        </section>
      </div>
    </ModulePage>
  );
}
