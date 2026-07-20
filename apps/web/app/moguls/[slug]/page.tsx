import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listAgents, listMissions, listMoguls } from '@/lib/orchestrator';
import { moguls } from '@/lib/moguls';
import { asNumber, asString, asStringArray, formatDate } from '@/components/empire/data';
import { readTeamDefinitions } from '@/components/empire/data-server';
import { Notice, ReadinessMeter, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Mogul Workspace — MOGULS OS' };

export default async function MogulWorkspacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mogul = moguls.find((entry) => entry.slug === slug);
  if (!mogul) notFound();

  const [mogulsResult, agentsResult, missionsResult, teams] = await Promise.all([
    listMoguls(),
    listAgents(),
    listMissions(),
    readTeamDefinitions(mogul.slug),
  ]);

  const apiMogul = (mogulsResult?.moguls ?? []).find(
    (entry) => asString(entry.slug)?.toLowerCase() === mogul.slug || entry.name === mogul.name,
  );
  const nativeModules = asStringArray(apiMogul?.native_modules);
  const successMetrics = asStringArray(apiMogul?.success_metrics);

  const agents = (agentsResult?.agents ?? []).filter((agent) => {
    const agentSlug = asString(agent.mogul_slug)?.toLowerCase();
    if (agentSlug) return agentSlug === mogul.slug;
    return asString(agent.mogul_name) === mogul.name;
  });

  const allMissions = missionsResult?.missions ?? [];
  const missions = allMissions.filter((mission) =>
    asStringArray(mission.requested_moguls).includes(mogul.slug),
  );

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="eyebrow">Mogul Workspace</span>
        <div className="ep-header-row" style={{ marginTop: 8 }}>
          <span className="ep-glyph-lg" aria-hidden="true">
            {mogul.glyph}
          </span>
          <div className="ep-header-text">
            <h1>{mogul.name}</h1>
            <span
              style={{
                color: 'var(--gold)',
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              {mogul.role}
            </span>
          </div>
        </div>
        <p>{mogul.summary}</p>
        <div className="ep-actions-row" style={{ marginTop: 16 }}>
          <Link className="mm-button mm-button-ghost" href="/moguls">
            Back to Mogul Command
          </Link>
        </div>
      </header>

      <section className="panel" aria-labelledby="readiness-title">
        <h2 className="ep-panel-title" id="readiness-title">
          Readiness
        </h2>
        <ReadinessMeter />
        <p className="ep-panel-sub" style={{ marginTop: 12 }}>
          Known limitation: model routing awaiting provider credentials. Next required action: wire provider
          credentials, then provision teams and agents.
        </p>
      </section>

      <div className="ep-grid-2">
        <div className="ep-section-stack">
          <section className="panel" aria-labelledby="teams-title">
            <h2 className="ep-panel-title" id="teams-title">
              Teams
            </h2>
            <p className="ep-panel-sub">
              Team definitions from <span className="ep-mono">config/teams/{mogul.slug}/</span> — the registry
              source of truth while the live API is unreachable.
            </p>
            {teams.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No team definitions found in config for {mogul.name}.
              </p>
            ) : (
              <div className="ep-list">
                {teams.map((team) => (
                  <div className="ep-list-row" key={team.slug}>
                    <div className="ep-list-row-main">
                      <strong>{team.name}</strong>
                      <small className="ep-mono">{team.slug}</small>
                    </div>
                    <div className="ep-badges">
                      {team.executionMode ? <span className="mm-chip">{team.executionMode} mode</span> : null}
                      {team.status ? <StatusBadge tone="plain" label={team.status} /> : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="agents-title">
            <h2 className="ep-panel-title" id="agents-title">
              Registered agents
            </h2>
            {agentsResult === null ? (
              <Notice muted title="Agent registry offline">
                The orchestrator did not respond. Registered agents live in the database seed and will list
                here once the backend is reachable.
              </Notice>
            ) : agents.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No agents are registered under {mogul.name} yet.
              </p>
            ) : (
              <div className="ep-list">
                {agents.map((agent) => (
                  <div className="ep-list-row" key={agent.id}>
                    <div className="ep-list-row-main">
                      <strong>{asString(agent.name) ?? agent.id}</strong>
                      <small>
                        <span className="ep-mono">{asString(agent.agent_key) ?? '—'}</span>
                        {asString(agent.team_name) ? ` — ${asString(agent.team_name)}` : ''}
                      </small>
                    </div>
                    <div className="ep-badges">
                      {asString(agent.agent_type) ? (
                        <span className="mm-chip">{asString(agent.agent_type)}</span>
                      ) : null}
                      {asString(agent.status) ? (
                        <StatusBadge tone="plain" label={asString(agent.status) ?? ''} />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="ep-section-stack">
          <section className="panel" aria-labelledby="missions-title">
            <h2 className="ep-panel-title" id="missions-title">
              Active missions
            </h2>
            {missionsResult === null ? (
              <Notice muted title="Mission feed offline">
                The orchestrator did not respond, so routed missions cannot be listed.
              </Notice>
            ) : missions.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No missions currently routed to {mogul.name}.
              </p>
            ) : (
              <div className="ep-list">
                {missions.map((mission) => (
                  <div className="ep-list-row" key={mission.id}>
                    <div className="ep-list-row-main">
                      <strong>{asString(mission.title) ?? asString(mission.objective) ?? mission.id}</strong>
                      <small>Created {formatDate(asString(mission.created_at))}</small>
                    </div>
                    {asString(mission.status) ? (
                      <StatusBadge tone="plain" label={asString(mission.status) ?? ''} />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="modules-title">
            <h2 className="ep-panel-title" id="modules-title">
              Native modules and success metrics
            </h2>
            {apiMogul ? (
              <div className="ep-section-stack">
                <div>
                  <p className="ep-panel-sub" style={{ marginBottom: 8 }}>
                    Native modules
                  </p>
                  {nativeModules.length > 0 ? (
                    <div className="ep-chip-row">
                      {nativeModules.map((module) => (
                        <span className="mm-chip" key={module}>
                          {module}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                      None declared in the registry payload.
                    </p>
                  )}
                </div>
                <div>
                  <p className="ep-panel-sub" style={{ marginBottom: 8 }}>
                    Success metrics
                  </p>
                  {successMetrics.length > 0 ? (
                    <div className="ep-chip-row">
                      {successMetrics.map((metric) => (
                        <span className="mm-chip" key={metric}>
                          {metric}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                      None declared in the registry payload.
                    </p>
                  )}
                </div>
                <dl>
                  <div className="ep-kv-row">
                    <dt>Teams (API)</dt>
                    <dd>{asNumber(apiMogul.team_count) ?? '—'}</dd>
                  </div>
                  <div className="ep-kv-row">
                    <dt>Agents (API)</dt>
                    <dd>{asNumber(apiMogul.agent_count) ?? '—'}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                The live registry payload for {mogul.name} is unavailable — module and metric declarations
                will render here once the orchestrator responds.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
