import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/lib/orchestrator';
import { isDemoProject, projectStatusTone, readString, statusBadgeClass, statusLabel } from './format';

const STATUS_ORDER = ['active', 'planning', 'idea', 'blocked', 'maintenance', 'completed', 'archived'];

export function EmpirePulse({ projects }: { projects: Project[] | null }) {
  return (
    <section className="panel" aria-labelledby="empire-pulse-title">
      <div className="section-head-row">
        <h2 id="empire-pulse-title">Empire pulse</h2>
        <Link href="/empire" className="panel-link">
          Open the empire <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </div>

      {projects === null ? (
        <p className="no-signal">Project registry offline — start the orchestrator to see the portfolio.</p>
      ) : projects.length === 0 ? (
        <p className="no-signal">
          No projects yet — <Link href="/empire/projects/new">import the first repository</Link> to bring the
          empire online.
        </p>
      ) : (
        <div className="pulse-groups">
          {groupByStatus(projects).map(([status, group]) => (
            <div key={status}>
              <div className="pulse-group-head">
                <span className={statusBadgeClass(projectStatusTone(status))}>{statusLabel(status)}</span>
                <span className="pulse-group-count">
                  {group.length} project{group.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="pulse-cards">
                {group.map((project) => {
                  const demo = isDemoProject(project);
                  const company = readString(project.company_name);
                  const assetType = readString(project.asset_type);
                  return (
                    <Link key={project.id} href="/empire/projects" className="pulse-card">
                      <span className="pulse-card-name">
                        {readString(project.name) ?? 'Untitled project'}
                      </span>
                      <span className="pulse-card-badges">
                        {demo && <span className="status-badge status-demo">Demo</span>}
                      </span>
                      <span className="pulse-card-meta">
                        {[company, assetType].filter(Boolean).join(' · ') || '—'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function groupByStatus(projects: Project[]): [string, Project[]][] {
  const groups = new Map<string, Project[]>();
  for (const project of projects) {
    const status = readString(project.status) ?? 'unknown';
    const group = groups.get(status);
    if (group) group.push(project);
    else groups.set(status, [project]);
  }
  return [...groups.entries()].sort(([a], [b]) => {
    const ia = STATUS_ORDER.indexOf(a);
    const ib = STATUS_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}
