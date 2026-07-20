import Link from 'next/link';
import { formatMoney, type NormalizedProject } from './data';
import { DemoBadge, StatusBadge } from './ui';

function assetTypeLabel(assetType: string | undefined): string {
  if (!assetType) return 'Unclassified';
  return assetType.charAt(0).toUpperCase() + assetType.slice(1);
}

/**
 * Portfolio project card. Progress is deliberately not a number: no
 * milestone/task data exists yet, so the bar renders an honest placeholder.
 */
export function ProjectCard({ project }: { project: NormalizedProject }) {
  return (
    <article className="ep-project-card" aria-label={`Project: ${project.name}`}>
      <div className="ep-project-card-head">
        <h3>
          <Link className="ep-text-link" href={`/empire/projects/${project.id}`}>
            {project.name}
          </Link>
        </h3>
        <div className="ep-badges">
          {project.demo ? <DemoBadge /> : null}
          <StatusBadge tone={project.phase.tone} label={project.phase.label} />
        </div>
      </div>

      <div className="ep-project-meta">
        <span>
          {assetTypeLabel(project.assetType)}
          {project.companyName ? ` — ${project.companyName}` : ''}
        </span>
        {project.objective ? <span>{project.objective}</span> : null}
      </div>

      <div className="ep-progress">
        <div className="ep-progress-track" aria-hidden="true" />
        <span className="ep-progress-note">Progress — · progress tracking not yet wired</span>
      </div>

      <dl>
        <div className="ep-kv-row">
          <dt>Contract value</dt>
          <dd>{formatMoney(project.contractValue, project.currency)}</dd>
        </div>
        <div className="ep-kv-row">
          <dt>Outstanding</dt>
          <dd>{formatMoney(project.outstandingAmount, project.currency)}</dd>
        </div>
        <div className="ep-kv-row">
          <dt>Assigned moguls</dt>
          <dd>
            {project.assignedMoguls.length > 0 ? (
              project.assignedMoguls.join(', ')
            ) : (
              <span className="ep-muted">Not recorded</span>
            )}
          </dd>
        </div>
        {project.repositoryUrl || project.deploymentUrl ? (
          <div className="ep-kv-row">
            <dt>Links</dt>
            <dd>
              {project.repositoryUrl ? (
                <a className="ep-text-link" href={project.repositoryUrl} rel="noreferrer">
                  Repository
                </a>
              ) : null}
              {project.repositoryUrl && project.deploymentUrl ? ' · ' : null}
              {project.deploymentUrl ? (
                <a className="ep-text-link" href={project.deploymentUrl} rel="noreferrer">
                  Deployment
                </a>
              ) : null}
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="ep-card-actions">
        <span className="ep-next-action">Next: {project.nextAction}</span>
        <Link
          className="ep-text-link"
          href={`/empire/projects/${project.id}`}
          aria-label={`Open ${project.name} workspace`}
        >
          Open
        </Link>
      </div>
    </article>
  );
}
