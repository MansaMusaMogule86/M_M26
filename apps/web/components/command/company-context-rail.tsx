'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Brain, ChevronRight, FolderKanban, History, Pin, Plus, Search, Workflow } from 'lucide-react';
import type { Project, Mission, Approval } from '@/lib/orchestrator';
import { StaggerReveal } from '@/components/motion';

interface ContextProject extends Project {
  demo?: boolean;
}

interface ContextMission extends Mission {
  demo?: boolean;
}

interface CompanyContextRailProps {
  projects: ContextProject[] | null;
  missions: ContextMission[] | null;
  approvals: Approval[] | null;
  className?: string;
}

export function CompanyContextRail({ projects, missions, approvals, className }: CompanyContextRailProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    internal: true,
    client: true,
    recent: true,
    workflows: true,
    memory: false,
    pinned: false,
  });

  const toggleSection = (key: keyof typeof expandedSections) => {
    setExpandedSections((s) => ({ ...s, [key]: !s[key] }));
  };

  const internalApps =
    projects?.filter((p) => p.asset_type === 'internal' || p.asset_type === 'venture') ?? [];
  const clientApps = projects?.filter((p) => p.asset_type === 'client') ?? [];
  const recentMissions = missions?.slice(0, 6) ?? [];
  const pendingCount = approvals?.length ?? 0;

  return (
    <aside className={`ctx-rail ${className || ''}`} aria-label="Company context">
      <StaggerReveal>
        {/* New Mission */}
        <div className="ctx-section">
          <Link href="/command?compose=new" className="ctx-new-mission">
            <Plus size={16} />
            <span>New mission</span>
          </Link>
        </div>

        {/* Search */}
        <div className="ctx-section">
          <div className="ctx-search">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search conversations"
            />
          </div>
        </div>

        {/* Internal Applications */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('internal')}
            aria-expanded={expandedSections.internal}
          >
            <FolderKanban size={14} />
            <span>Internal applications</span>
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.internal ? 'open' : ''}`} />
          </button>
          {expandedSections.internal && (
            <ul className="ctx-list">
              {internalApps.length === 0 ? (
                <li className="ctx-empty">No internal apps</li>
              ) : (
                internalApps.map((app) => (
                  <li key={app.id}>
                    <Link href={`/empire/projects/${app.id}`} className="ctx-link">
                      <span className="ctx-link-name">{app.name || 'Untitled'}</span>
                      {app.demo && <span className="ctx-demo">DEMO</span>}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* Client Applications */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('client')}
            aria-expanded={expandedSections.client}
          >
            <FolderKanban size={14} />
            <span>Client applications</span>
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.client ? 'open' : ''}`} />
          </button>
          {expandedSections.client && (
            <ul className="ctx-list">
              {clientApps.length === 0 ? (
                <li className="ctx-empty">No client apps</li>
              ) : (
                clientApps.map((app) => (
                  <li key={app.id}>
                    <Link href={`/empire/projects/${app.id}`} className="ctx-link">
                      <span className="ctx-link-name">{app.name || 'Untitled'}</span>
                      {app.demo && <span className="ctx-demo">DEMO</span>}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* Recent Missions */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('recent')}
            aria-expanded={expandedSections.recent}
          >
            <History size={14} />
            <span>Recent missions</span>
            {pendingCount > 0 && <span className="ctx-badge">{pendingCount}</span>}
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.recent ? 'open' : ''}`} />
          </button>
          {expandedSections.recent && (
            <ul className="ctx-list">
              {recentMissions.length === 0 ? (
                <li className="ctx-empty">No recent missions</li>
              ) : (
                recentMissions.map((m) => (
                  <li key={m.id}>
                    <Link href={`/command?mission=${m.id}`} className="ctx-link ctx-mission">
                      <span className="ctx-link-name">{m.title || m.objective || m.id.slice(0, 8)}</span>
                      <span className={`ctx-status ctx-status-${m.status || 'unknown'}`}>{m.status}</span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>

        {/* Saved Workflows */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('workflows')}
            aria-expanded={expandedSections.workflows}
          >
            <Workflow size={14} />
            <span>Saved workflows</span>
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.workflows ? 'open' : ''}`} />
          </button>
          {expandedSections.workflows && (
            <ul className="ctx-list">
              <li>
                <Link href="/workflows" className="ctx-link">
                  <span className="ctx-link-name">SaaS Landing Page Launch</span>
                  <span className="ctx-meta">8 steps</span>
                </Link>
              </li>
              <li>
                <Link href="/workflows" className="ctx-link">
                  <span className="ctx-link-name">Security Audit</span>
                  <span className="ctx-meta">12 steps</span>
                </Link>
              </li>
              <li>
                <Link href="/workflows" className="ctx-link">
                  <span className="ctx-link-name">New Client Onboarding</span>
                  <span className="ctx-meta">6 steps</span>
                </Link>
              </li>
            </ul>
          )}
        </div>

        {/* Company Memory */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('memory')}
            aria-expanded={expandedSections.memory}
          >
            <Brain size={14} />
            <span>Company memory</span>
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.memory ? 'open' : ''}`} />
          </button>
          {expandedSections.memory && (
            <ul className="ctx-list">
              <li>
                <Link href="/memory" className="ctx-link">
                  <span className="ctx-link-name">Positioning decisions</span>
                  <span className="ctx-meta">12 items</span>
                </Link>
              </li>
              <li>
                <Link href="/memory" className="ctx-link">
                  <span className="ctx-link-name">Tech stack choices</span>
                  <span className="ctx-meta">8 items</span>
                </Link>
              </li>
              <li>
                <Link href="/memory" className="ctx-link">
                  <span className="ctx-link-name">Launch playbooks</span>
                  <span className="ctx-meta">5 items</span>
                </Link>
              </li>
            </ul>
          )}
        </div>

        {/* Pinned Artifacts */}
        <div className="ctx-section">
          <button
            className="ctx-header"
            onClick={() => toggleSection('pinned')}
            aria-expanded={expandedSections.pinned}
          >
            <Pin size={14} />
            <span>Pinned artifacts</span>
            <ChevronRight size={14} className={`ctx-chevron ${expandedSections.pinned ? 'open' : ''}`} />
          </button>
          {expandedSections.pinned && (
            <ul className="ctx-list">
              <li className="ctx-empty">No pinned artifacts</li>
            </ul>
          )}
        </div>
      </StaggerReveal>
    </aside>
  );
}
