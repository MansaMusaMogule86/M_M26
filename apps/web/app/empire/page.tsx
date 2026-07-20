import type { Metadata } from 'next';
import Link from 'next/link';
import { listProjects } from '@/lib/orchestrator';
import { normalizeProject } from '@/components/empire/data';
import { EmpireFilters } from '@/components/empire/empire-filters';
import { OfflineState, PageHead, StatTile } from '@/components/empire/ui';

export const metadata: Metadata = { title: 'Empire — MOGULS OS' };

export default async function EmpirePage() {
  const result = await listProjects();
  const projects = (result?.projects ?? []).map(normalizeProject);

  const countBy = (status: string) => projects.filter((project) => project.status === status).length;

  return (
    <div className="page-stack">
      <PageHead
        eyebrow="Empire Portfolio"
        title="Empire"
        description="Every venture, client engagement, and internal build in the Mansa Moguls portfolio — with live status from the platform database. Rows marked DEMO are seeded showcase data."
        actions={
          <>
            <Link className="mm-button-ghost mm-button" href="/empire/projects">
              All projects
            </Link>
            <Link className="mm-button" href="/empire/projects/new">
              New project intake
            </Link>
          </>
        }
      />

      {result === null ? (
        <OfflineState subject="The project portfolio" />
      ) : (
        <>
          <section className="ep-stat-strip" aria-label="Portfolio summary by phase">
            <StatTile label="Projects" value={projects.length} hint="Across all classifications" />
            <StatTile label="In Development" value={countBy('active')} hint="Status: active" />
            <StatTile label="Planning" value={countBy('planning')} hint="Status: planning" />
            <StatTile label="Blocked" value={countBy('paused')} hint="Status: paused" />
            <StatTile label="Completed" value={countBy('completed')} hint="Status: completed" />
            <StatTile label="Archived" value={countBy('archived')} hint="Status: archived" />
          </section>

          <EmpireFilters projects={projects} />
        </>
      )}
    </div>
  );
}
