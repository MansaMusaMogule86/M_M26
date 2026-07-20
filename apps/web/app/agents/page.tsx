import type { Metadata } from 'next';
import { listAgents } from '@/lib/orchestrator';
import { asNumber, asString, asStringArray, formatMoney } from '@/components/empire/data';
import { OfflineState, PageHead, StatTile, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Agents — MOGULS OS' };

export default async function AgentsPage() {
  const result = await listAgents();
  const agents = result?.agents ?? [];

  const mogulCounts = new Map<string, number>();
  for (const agent of agents) {
    const key = asString(agent.mogul_name) ?? 'Unassigned';
    mogulCounts.set(key, (mogulCounts.get(key) ?? 0) + 1);
  }
  const sortedMogulCounts = [...mogulCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Workforce"
        title="Agent registry"
        description="Every agent registered in the platform database, grouped by Mogul. This page renders only live registry rows — when the backend is down, nothing is fabricated to fill the grid."
      />

      {result === null ? (
        <OfflineState subject="The agent registry (seeded into the platform database)" />
      ) : agents.length === 0 ? (
        <section className="empty-state">
          <strong>No agents registered</strong>
          <p>The registry table is empty for this organization — run the database seed to populate it.</p>
        </section>
      ) : (
        <>
          <section className="ep-stat-strip" aria-label="Agent counts by Mogul">
            <StatTile label="Total agents" value={agents.length} />
            {sortedMogulCounts.map(([mogulName, count]) => (
              <StatTile key={mogulName} label={mogulName} value={count} />
            ))}
          </section>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Key</th>
                  <th>Mogul</th>
                  <th>Team</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Cost limit / run</th>
                  <th>Models</th>
                  <th>Tools</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => {
                  const models = asStringArray(agent.allowed_models);
                  const tools = asStringArray(agent.allowed_tools);
                  const costLimit = asNumber(agent.cost_limit_usd_per_run);
                  return (
                    <tr key={agent.id}>
                      <td>
                        <strong>{asString(agent.name) ?? agent.id}</strong>
                      </td>
                      <td className="ep-mono">{asString(agent.agent_key) ?? '—'}</td>
                      <td>{asString(agent.mogul_name) ?? '—'}</td>
                      <td>{asString(agent.team_name) ?? '—'}</td>
                      <td>{asString(agent.agent_type) ?? '—'}</td>
                      <td>
                        {asString(agent.status) ? (
                          <StatusBadge tone="plain" label={asString(agent.status) ?? ''} />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{formatMoney(costLimit)}</td>
                      <td>
                        {models.length > 0 ? (
                          <span className="ep-chip-row">
                            {models.map((model) => (
                              <span className="mm-chip" key={model}>
                                {model}
                              </span>
                            ))}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {tools.length > 0 ? (
                          <span className="ep-chip-row">
                            {tools.map((tool) => (
                              <span className="mm-chip" key={tool}>
                                {tool}
                              </span>
                            ))}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
