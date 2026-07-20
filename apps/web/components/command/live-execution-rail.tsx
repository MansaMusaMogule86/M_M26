'use client';

import Link from 'next/link';
import { AlertCircle, CheckCircle2, Clock, DollarSign, Server, Shield, TrendingUp, Zap } from 'lucide-react';
import type { Mission, MissionEvent, MissionTask, Approval, Agent } from '@/lib/orchestrator';
import { PanelExpansion, PulseIndicator } from '@/components/motion';
import { formatMoney, relativeAge } from '@/components/empire/data';

interface LiveExecutionRailProps {
  activeMission: Mission | null;
  events: MissionEvent[] | null;
  tasks: MissionTask[] | null;
  approvals: Approval[] | null;
  agents: Agent[] | null;
  health: { status: string } | null;
  summary: { total_mission_cost?: number; running?: number } | null;
  className?: string;
}

export function LiveExecutionRail({
  activeMission,
  events,
  tasks,
  approvals,
  agents,
  health,
  summary,
  className,
}: LiveExecutionRailProps) {
  const activeTasks = tasks?.filter((t) => t.status === 'running' || t.status === 'ready') ?? [];
  const completedTasks = tasks?.filter((t) => t.status === 'completed') ?? [];
  const blockedTasks = tasks?.filter((t) => t.status === 'blocked' || t.status === 'failed') ?? [];
  const pendingApprovals = approvals?.filter((a) => a.state === 'pending') ?? [];

  const missionCost = Number(activeMission?.actual_cost_usd ?? summary?.total_mission_cost ?? 0);
  const isRunning = activeMission?.status === 'running';
  const progress = tasks && tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  return (
    <aside className={`exec-rail ${className || ''}`} aria-label="Live execution">
      {/* Active Mission Core */}
      <div className="exec-core">
        <div className="exec-core-header">
          <span className="exec-label">Active mission</span>
          {isRunning && <PulseIndicator tone="live" label="Running" />}
        </div>

        {activeMission ? (
          <>
            <h3 className="exec-mission-title">
              {activeMission.title || activeMission.objective || 'Untitled mission'}
            </h3>
            <div className="exec-meta-row">
              <span className={`exec-status exec-status-${activeMission.status}`}>
                {activeMission.status}
              </span>
              <span className="exec-time">
                {activeMission.created_at && relativeAge(activeMission.created_at)}
              </span>
            </div>

            {/* Progress bar */}
            <div className="exec-progress-wrap">
              <div className="exec-progress-bar">
                <div
                  className="exec-progress-fill"
                  style={{ '--progress': `${progress}%` } as React.CSSProperties}
                />
              </div>
              <span className="exec-progress-text">{progress}% complete</span>
            </div>
          </>
        ) : (
          <p className="exec-no-mission">No active mission selected</p>
        )}
      </div>

      {/* Active Moguls */}
      <PanelExpansion open={true}>
        <div className="exec-section">
          <h4 className="exec-section-title">
            <Zap size={14} />
            Active Moguls
          </h4>
          {(() => {
            const moguls = activeMission?.requested_moguls;
            if (Array.isArray(moguls) && moguls.length > 0) {
              return (
                <div className="exec-moguls">
                  {moguls.map((mogul: string) => (
                    <span key={mogul} className="exec-mogul-chip">
                      {mogul}
                    </span>
                  ))}
                </div>
              );
            }
            return <p className="exec-empty">No Moguls assigned</p>;
          })()}
        </div>
      </PanelExpansion>

      {/* Active Agents */}
      <PanelExpansion open={true}>
        <div className="exec-section">
          <h4 className="exec-section-title">
            <Server size={14} />
            Active agents
          </h4>
          {agents && agents.length > 0 ? (
            <ul className="exec-agent-list">
              {agents.slice(0, 4).map((agent) => (
                <li key={agent.id} className="exec-agent">
                  <span className="exec-agent-name">{agent.name || agent.id.slice(0, 8)}</span>
                  <span className={`exec-agent-status exec-agent-status-${agent.status}`}>
                    {agent.status}
                  </span>
                </li>
              ))}
              {agents.length > 4 && <li className="exec-more">+{agents.length - 4} more</li>}
            </ul>
          ) : (
            <p className="exec-empty">No agents active</p>
          )}
        </div>
      </PanelExpansion>

      {/* Task Status */}
      <div className="exec-section">
        <h4 className="exec-section-title">
          <CheckCircle2 size={14} />
          Task status
        </h4>
        <div className="exec-task-grid">
          <div className="exec-task-stat">
            <span className="exec-task-number">{activeTasks.length}</span>
            <span className="exec-task-label">Active</span>
          </div>
          <div className="exec-task-stat">
            <span className="exec-task-number">{completedTasks.length}</span>
            <span className="exec-task-label">Done</span>
          </div>
          <div className="exec-task-stat">
            <span className="exec-task-number">{blockedTasks.length}</span>
            <span className="exec-task-label">Blocked</span>
          </div>
        </div>

        {blockedTasks.length > 0 && (
          <div className="exec-blocked-alert">
            <AlertCircle size={14} />
            <span>
              {blockedTasks.length} task{blockedTasks.length > 1 ? 's' : ''} blocked
            </span>
          </div>
        )}
      </div>

      {/* Pending Approvals */}
      <PanelExpansion open={pendingApprovals.length > 0}>
        <div className="exec-section">
          <h4 className="exec-section-title">
            <Shield size={14} />
            Pending approvals
            {pendingApprovals.length > 0 && <span className="exec-badge">{pendingApprovals.length}</span>}
          </h4>
          {pendingApprovals.length === 0 ? (
            <p className="exec-empty">No approvals pending</p>
          ) : (
            <ul className="exec-approval-list">
              {pendingApprovals.slice(0, 3).map((approval) => (
                <li key={approval.id} className="exec-approval-item">
                  <span className="exec-approval-action">{String(approval.action || 'Action required')}</span>
                  <Link href={`/approvals#${approval.id}`} className="exec-approval-link">
                    Review
                  </Link>
                </li>
              ))}
              {pendingApprovals.length > 3 && (
                <li className="exec-more">
                  <Link href="/approvals">+{pendingApprovals.length - 3} more approvals</Link>
                </li>
              )}
            </ul>
          )}
        </div>
      </PanelExpansion>

      {/* Cost & Runtime */}
      <div className="exec-section">
        <h4 className="exec-section-title">
          <DollarSign size={14} />
          Cost & runtime
        </h4>
        <div className="exec-cost-grid">
          <div className="exec-cost-item">
            <span className="exec-cost-label">Mission cost</span>
            <span className="exec-cost-value">{formatMoney(missionCost)}</span>
          </div>
          <div className="exec-cost-item">
            <span className="exec-cost-label">Running missions</span>
            <span className="exec-cost-value">{summary?.running ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Recent Events */}
      <PanelExpansion open={Boolean(events && events.length > 0)}>
        <div className="exec-section">
          <h4 className="exec-section-title">
            <Clock size={14} />
            Recent events
          </h4>
          {events && events.length > 0 ? (
            <ul className="exec-event-list">
              {events.slice(0, 5).map((event) => (
                <li key={event.id} className="exec-event">
                  <span className="exec-event-type">{event.event_type}</span>
                  <span className="exec-event-time">{event.created_at && relativeAge(event.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="exec-empty">No events yet</p>
          )}
        </div>
      </PanelExpansion>

      {/* System Health */}
      <div className="exec-section exec-health">
        <h4 className="exec-section-title">
          <TrendingUp size={14} />
          System health
        </h4>
        <div className="exec-health-row">
          <span>Orchestrator</span>
          <PulseIndicator
            tone={health?.status === 'ok' ? 'live' : 'blocked'}
            label={health?.status === 'ok' ? 'Online' : 'Offline'}
          />
        </div>
      </div>
    </aside>
  );
}
