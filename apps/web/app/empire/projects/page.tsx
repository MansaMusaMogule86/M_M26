import type { Metadata } from 'next';
import Link from 'next/link';
import { listProjects } from '@/lib/orchestrator';
import { formatMoney, normalizeProject, type NormalizedProject } from '@/components/empire/data';
import { ProjectCard } from '@/components/empire/project-card';
import { DemoBadge, OfflineState, PageHead, StatusBadge } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Projects — MOGULS OS' };

type SortKey = 'name' | 'status';

function sortProjects(projects: NormalizedProject[], sort: SortKey, direction: 'asc' | 'desc') {
  const factor = direction === 'asc' ? 1 : -1;
  return [...projects].sort((a, b) => {
    const left = sort === 'name' ? a.name : (a.status ?? '');
    const right = sort === 'name' ? b.name : (b.status ?? '');
    return left.localeCompare(right) * factor || a.name.localeCompare(b.name);
  });
}

function SortHeader({
  label,
  sortKey,
  current,
  direction,
}: {
  label: string;
  sortKey: SortKey;
  current: SortKey;
  direction: 'asc' | 'desc';
}) {
  const isActive = current === sortKey;
  const nextDirection = isActive && direction === 'asc' ? 'desc' : 'asc';
  return (
    <Link
      className="ep-sort-link"
      aria-current={isActive}
      href={`/empire/projects?sort=${sortKey}&dir=${nextDirection}`}
    >
      {label}
      <span aria-hidden="true">{isActive ? (direction === 'asc' ? '↑' : '↓') : '↕'}</span>
    </Link>
  );
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sort: SortKey = params.sort === 'status' ? 'status' : 'name';
  const direction: 'asc' | 'desc' = params.dir === 'desc' ? 'desc' : 'asc';

  const result = await listProjects();
  const projects = sortProjects((result?.projects ?? []).map(normalizeProject), sort, direction);

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Empire Portfolio"
        title="Projects"
        description="The full project register — sortable table on wide screens, cards below 1100px. DEMO rows are seeded showcase data; every other row is a live database record."
        actions={
          <Link className="mm-button" href="/empire/projects/new">
            New project intake
          </Link>
        }
      />

      {result === null ? (
        <OfflineState subject="The project register" />
      ) : projects.length === 0 ? (
        <section className="empty-state">
          <strong>No projects registered</strong>
          <p>The portfolio table is empty for this organization.</p>
        </section>
      ) : (
        <>
          <div className="ep-table-view">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>
                      <SortHeader label="Name" sortKey="name" current={sort} direction={direction} />
                    </th>
                    <th>Classification</th>
                    <th>Client / Company</th>
                    <th>
                      <SortHeader label="Phase" sortKey="status" current={sort} direction={direction} />
                    </th>
                    <th>Contract</th>
                    <th>Outstanding</th>
                    <th>Next action</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id}>
                      <td>
                        <strong>
                          <Link className="ep-text-link" href={`/empire/projects/${project.id}`}>
                            {project.name}
                          </Link>
                        </strong>{' '}
                        {project.demo ? <DemoBadge /> : null}
                      </td>
                      <td>{project.assetType ?? '—'}</td>
                      <td>{project.companyName ?? '—'}</td>
                      <td>
                        <StatusBadge tone={project.phase.tone} label={project.phase.label} />{' '}
                        <span className="ep-muted ep-mono">{project.phase.raw}</span>
                      </td>
                      <td>{formatMoney(project.contractValue, project.currency)}</td>
                      <td>{formatMoney(project.outstandingAmount, project.currency)}</td>
                      <td className="ep-muted">{project.nextAction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ep-cards-view">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
