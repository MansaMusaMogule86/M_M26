import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listMissions, listProjects, getMission, type Mission } from '@/lib/orchestrator';
import { asString, formatDate, formatMoney, normalizeProject } from '@/components/empire/data';
import { DefinitionList, DemoBadge, Notice, OfflineState, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Project Workspace — MOGULS OS' };

function missionTitle(mission: Mission): string {
  return asString(mission.title) ?? asString(mission.objective) ?? mission.id;
}

export default async function ProjectWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [projectsResult, missionsResult] = await Promise.all([listProjects(), listMissions()]);

  if (projectsResult === null) {
    return (
      <div className="page-stack">
        <OfflineState subject="This project workspace" />
      </div>
    );
  }

  const raw = projectsResult.projects.find((project) => project.id === id || project.slug === id);
  if (!raw) notFound();

  const project = normalizeProject(raw);
  const missions = (missionsResult?.missions ?? []).filter((mission) => mission.project_id === project.id);

  // Phase 3: progress derived from the real completion of mission tasks.
  const progress = await (async () => {
    if (missions.length === 0) return { pct: 0, done: 0, total: 0 };
    const taskSets = await Promise.all(
      missions.map((mission) => getMission(mission.id).then((res) => res?.tasks ?? [])),
    );
    const all = taskSets.flat();
    const total = all.length;
    const done = all.filter((task) => asString(task.status) === 'completed').length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { pct, done, total };
  })();

  return (
    <div className="page-stack">
      <header className="page-header">
        <span className="eyebrow">Project Workspace</span>
        <div className="ep-header-row" style={{ marginTop: 8 }}>
          <h1>{project.name}</h1>
          <div className="ep-badges">
            {project.demo ? <DemoBadge /> : null}
            <StatusBadge tone={project.phase.tone} label={project.phase.label} />
          </div>
        </div>
        <p>{project.objective ?? 'No objective recorded for this project yet.'}</p>
        <div className="ep-actions-row" style={{ marginTop: 16 }}>
          <Link className="mm-button mm-button-ghost" href="/empire/projects">
            Back to projects
          </Link>
          {project.deploymentUrl ? (
            <a className="mm-button mm-button-ghost" href={project.deploymentUrl} rel="noreferrer">
              Open deployment
            </a>
          ) : null}
        </div>
      </header>

      <div className="ep-grid-2">
        <div className="ep-section-stack">
          <section className="panel" aria-labelledby="overview-title">
            <h2 className="ep-panel-title" id="overview-title">
              Overview
            </h2>
            <DefinitionList
              rows={[
                { term: 'Classification', value: project.assetType ?? '—' },
                { term: 'Client / company', value: project.companyName ?? '—' },
                {
                  term: 'Phase',
                  value: (
                    <>
                      {project.phase.label} <span className="ep-muted ep-mono">({project.phase.raw})</span>
                    </>
                  ),
                },
                {
                  term: 'Progress',
                  value: (
                    <span className="ep-progress">
                      <span className="ep-progress-track">
                        <span className="ep-progress-fill" style={{ width: `${progress.pct}%` }} />
                      </span>
                      <span className="ep-progress-note">
                        {progress.pct}% · {progress.done}/{progress.total} tasks complete
                      </span>
                    </span>
                  ),
                },
                {
                  term: 'Assigned moguls',
                  value:
                    project.assignedMoguls.length > 0 ? (
                      project.assignedMoguls.join(', ')
                    ) : (
                      <span className="ep-muted">Not recorded</span>
                    ),
                },
                {
                  term: 'Repository',
                  value: project.repositoryUrl ? (
                    <a className="ep-text-link" href={project.repositoryUrl} rel="noreferrer">
                      {project.repositoryUrl}
                    </a>
                  ) : (
                    '—'
                  ),
                },
                {
                  term: 'Deployment / preview',
                  value: project.deploymentUrl ? (
                    <a className="ep-text-link" href={project.deploymentUrl} rel="noreferrer">
                      {project.deploymentUrl}
                    </a>
                  ) : (
                    '—'
                  ),
                },
                {
                  term: 'Stack',
                  value:
                    project.technologyStack.length > 0 ? (
                      <span className="ep-chip-row">
                        {project.technologyStack.map((tech) => (
                          <span className="mm-chip" key={tech}>
                            {tech}
                          </span>
                        ))}
                      </span>
                    ) : (
                      '—'
                    ),
                },
                { term: 'Next required action', value: project.nextAction },
              ]}
            />
          </section>

          <section className="panel" aria-labelledby="missions-title">
            <h2 className="ep-panel-title" id="missions-title">
              Missions
            </h2>
            <p className="ep-panel-sub">Missions routed to this project, from the orchestrator.</p>
            {missionsResult === null ? (
              <Notice muted title="Mission feed offline">
                The orchestrator did not respond, so missions cannot be listed for this project.
              </Notice>
            ) : missions.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No missions are currently linked to this project.
              </p>
            ) : (
              <div className="ep-list">
                {missions.map((mission) => (
                  <div className="ep-list-row" key={mission.id}>
                    <div className="ep-list-row-main">
                      <strong>{missionTitle(mission)}</strong>
                      <small>
                        Created {formatDate(asString(mission.created_at))}
                        {asString(mission.mogul) ? ` — Mogul: ${asString(mission.mogul)}` : ''}
                      </small>
                    </div>
                    {asString(mission.status) ? (
                      <StatusBadge tone="plain" label={asString(mission.status) ?? ''} />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel" aria-labelledby="activity-title">
            <h2 className="ep-panel-title" id="activity-title">
              Activity
            </h2>
            <p className="ep-panel-sub">
              Cross-mission event streams are not aggregated yet — the mission ledger above is the current
              activity record for this project.
            </p>
            {missions.length === 0 ? (
              <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
                No activity recorded.
              </p>
            ) : (
              <div className="ep-list">
                {missions.map((mission) => (
                  <div className="ep-list-row" key={mission.id}>
                    <div className="ep-list-row-main">
                      <strong>{missionTitle(mission)}</strong>
                      <small>
                        Last update {formatDate(asString(mission.updated_at) ?? asString(mission.created_at))}
                      </small>
                    </div>
                    {asString(mission.status) ? (
                      <StatusBadge tone="plain" label={asString(mission.status) ?? ''} />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="ep-section-stack">
          <section className="panel" aria-labelledby="economics-title">
            <h2 className="ep-panel-title" id="economics-title">
              Economics
            </h2>
            <DefinitionList
              rows={[
                { term: 'Contract value', value: formatMoney(project.contractValue, project.currency) },
                { term: 'Revenue received', value: formatMoney(project.revenueReceived, project.currency) },
                { term: 'Outstanding', value: formatMoney(project.outstandingAmount, project.currency) },
                { term: 'Monthly cost', value: formatMoney(project.monthlyCost, project.currency) },
                { term: 'Currency', value: project.currency },
              ]}
            />
          </section>

          <section className="panel" aria-labelledby="twin-title">
            <h2 className="ep-panel-title" id="twin-title">
              Project Twin
            </h2>
            <p className="ep-muted" style={{ margin: 0, fontSize: 13 }}>
              Awaiting twin population — no Project Twin nodes have been recorded for this project.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
