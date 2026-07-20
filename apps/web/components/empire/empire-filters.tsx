'use client';

import { useMemo, useState } from 'react';
import type { NormalizedProject } from './data';
import { ProjectCard } from './project-card';

const TYPE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'internal', label: 'Internal' },
  { key: 'client', label: 'Client' },
  { key: 'venture', label: 'Venture' },
] as const;

const STATUS_FILTERS = [
  { key: 'all', label: 'All statuses' },
  { key: 'planning', label: 'Planning' },
  { key: 'active', label: 'In Development' },
  { key: 'paused', label: 'Blocked' },
  { key: 'completed', label: 'Completed' },
  { key: 'archived', label: 'Archived' },
] as const;

type TypeFilter = (typeof TYPE_FILTERS)[number]['key'];
type StatusFilter = (typeof STATUS_FILTERS)[number]['key'];

/** Client-side group/filter controls for the Empire portfolio grid. */
export function EmpireFilters({ projects }: { projects: NormalizedProject[] }) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const visible = useMemo(
    () =>
      projects.filter((project) => {
        const typeOk = typeFilter === 'all' || project.assetType === typeFilter;
        const statusOk = statusFilter === 'all' || project.status === statusFilter;
        return typeOk && statusOk;
      }),
    [projects, typeFilter, statusFilter],
  );

  return (
    <>
      <div className="ep-filter-bar" role="group" aria-label="Portfolio filters">
        <div className="ep-filter-group" role="group" aria-label="Filter by classification">
          <span className="ep-filter-label">Classification</span>
          {TYPE_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className="ep-filter-chip"
              aria-pressed={typeFilter === filter.key}
              onClick={() => setTypeFilter(filter.key)}
            >
              {filter.label}
              <span className="ep-count">
                {filter.key === 'all'
                  ? projects.length
                  : projects.filter((project) => project.assetType === filter.key).length}
              </span>
            </button>
          ))}
        </div>
        <div className="ep-filter-group" role="group" aria-label="Filter by phase">
          <span className="ep-filter-label">Phase</span>
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className="ep-filter-chip"
              aria-pressed={statusFilter === filter.key}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
              <span className="ep-count">
                {filter.key === 'all'
                  ? projects.length
                  : projects.filter((project) => project.status === filter.key).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="ep-project-grid">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <section className="empty-state">
          <strong>No projects match these filters</strong>
          <p>Adjust the classification or phase filters to widen the view.</p>
        </section>
      )}
    </>
  );
}
