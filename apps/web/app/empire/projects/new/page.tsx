import type { Metadata } from 'next';
import { readPortfolioConfigProjects } from '@/components/empire/data-server';
import { Notice, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'New Project — MOGULS OS' };

export default async function NewProjectPage() {
  const configProjects = await readPortfolioConfigProjects();

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Empire Portfolio"
        title="Project intake"
        description="Stage a new venture, client engagement, or internal build. Submissions activate when the project creation API ships with the next backend workstream."
      />

      <div className="ep-grid-2">
        <section className="panel ep-section-stack" aria-labelledby="intake-form-title">
          <h2 className="ep-panel-title" id="intake-form-title">
            Intake form
          </h2>
          <Notice title="Project creation API lands with the next backend workstream — this intake is staged">
            The form below is wired for validation and review only. Submission is disabled until the
            orchestrator exposes a project creation endpoint; nothing you enter here is persisted.
          </Notice>
          <form className="ep-form" aria-describedby="intake-staged-note">
            <p id="intake-staged-note" className="ep-muted" style={{ margin: 0, fontSize: 12 }}>
              All fields are staged — submit is intentionally disabled.
            </p>
            <div className="ep-field">
              <label htmlFor="project-name">Project name</label>
              <input
                id="project-name"
                name="name"
                type="text"
                placeholder="e.g. Acme Commerce Relaunch"
                disabled
              />
            </div>
            <div className="ep-field">
              <label htmlFor="project-type">Classification</label>
              <select id="project-type" name="asset_type" disabled>
                <option value="venture">Venture</option>
                <option value="client">Client</option>
                <option value="internal">Internal</option>
              </select>
            </div>
            <div className="ep-field">
              <label htmlFor="project-client">Client / company</label>
              <input
                id="project-client"
                name="client"
                type="text"
                placeholder="Company this project serves"
                disabled
              />
            </div>
            <div className="ep-field">
              <label htmlFor="project-objective">Objective</label>
              <textarea
                id="project-objective"
                name="objective"
                placeholder="What outcome does this project exist to produce?"
                disabled
              />
            </div>
            <div className="ep-field">
              <label htmlFor="project-repo">Repository URL</label>
              <input
                id="project-repo"
                name="repository_url"
                type="url"
                placeholder="https://github.com/…"
                disabled
              />
            </div>
            <div>
              <button type="submit" className="mm-button" disabled aria-disabled="true">
                Submit intake (staged)
              </button>
            </div>
          </form>
        </section>

        <aside className="panel ep-section-stack" aria-labelledby="config-import-title">
          <h2 className="ep-panel-title" id="config-import-title">
            Import from portfolio config
          </h2>
          <p className="ep-panel-sub">
            The repository seeds {configProjects?.length ?? '—'} projects via{' '}
            <span className="ep-mono">config/portfolio/projects.yaml</span>. These already exist in the
            database seed — listed here so intake never duplicates them.
          </p>
          {configProjects ? (
            <div className="ep-list">
              {configProjects.map((project) => (
                <div className="ep-list-row" key={project.name}>
                  <div className="ep-list-row-main">
                    <strong>{project.name}</strong>
                    <small>
                      {project.assignedMoguls.length > 0
                        ? `Moguls: ${project.assignedMoguls.join(', ')}`
                        : 'No moguls assigned in config'}
                      {project.nextMission ? ` — ${project.nextMission}` : ''}
                    </small>
                  </div>
                  <div className="ep-badges">
                    {project.type ? <span className="mm-chip">{project.type}</span> : null}
                    {project.status ? <StatusBadge tone="plain" label={project.status} /> : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Notice muted title="Portfolio config unreadable">
              config/portfolio/projects.yaml could not be read from this environment.
            </Notice>
          )}
        </aside>
      </div>
    </div>
  );
}
