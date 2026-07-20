import { MetricCard } from '@/components/metric-card';
import type { Agent, Mission, OrchestratorHealth, OrchestratorSummary, Project } from '@/lib/orchestrator';
import { formatUsd, isToday, readNumber, readString, relativeTime } from './format';

const IN_PROGRESS = new Set(['planning', 'approved', 'running']);
const NO_SIGNAL = 'no signal — registry offline';

export function MetricStrip({
  projects,
  missions,
  agents,
  pendingApprovalCount,
  summary,
  health,
}: {
  projects: Project[] | null;
  missions: Mission[] | null;
  agents: Agent[] | null;
  pendingApprovalCount: number | null;
  summary: OrchestratorSummary | null;
  health: OrchestratorHealth | null;
}) {
  const activeProjects = projects?.filter((p) => readString(p.status) === 'active').length;
  const inProgress = missions?.filter((m) => IN_PROGRESS.has(readString(m.status) ?? '')).length;
  const blocked = missions?.filter((m) => readString(m.status) === 'blocked').length;
  const verified = missions?.filter((m) => readString(m.status) === 'verified').length;
  const activeAgents = agents?.filter((a) => readString(a.status) === 'active').length;

  // Cost today: sum of actual spend on missions touched today. The summary view
  // only exposes an all-time total, so per-day cost is derived from mission rows.
  const costToday = missions
    ? missions
        .filter((m) => isToday(readString(m.updated_at) ?? readString(m.created_at)))
        .reduce((sum, m) => sum + (readNumber(m.actual_cost_usd) ?? 0), 0)
    : null;
  const missionsTouchedToday = missions?.filter((m) =>
    isToday(readString(m.updated_at) ?? readString(m.created_at)),
  ).length;

  const approvals = pendingApprovalCount ?? summary?.awaiting_approval ?? null;

  return (
    <div className="metric-grid" role="group" aria-label="Operational metrics">
      <MetricCard
        label="Active projects"
        value={activeProjects !== undefined ? String(activeProjects) : '—'}
        detail={projects ? `${projects.length} in portfolio` : NO_SIGNAL}
      />
      <MetricCard
        label="Missions in progress"
        value={inProgress !== undefined ? String(inProgress) : '—'}
        detail={missions ? 'planning · approved · running' : NO_SIGNAL}
      />
      <MetricCard
        label="Pending approvals"
        value={approvals !== null ? String(approvals) : '—'}
        detail={approvals !== null ? 'Gbara policy queue' : NO_SIGNAL}
        tone={approvals !== null && approvals > 0 ? 'warning' : 'neutral'}
      />
      <MetricCard
        label="Running agents"
        value={activeAgents !== undefined ? String(activeAgents) : '—'}
        detail={agents ? `${agents.length} registered` : NO_SIGNAL}
      />
      <MetricCard
        label="Blocked work"
        value={blocked !== undefined ? String(blocked) : '—'}
        detail={missions ? 'missions halted' : NO_SIGNAL}
        tone={blocked !== undefined && blocked > 0 ? 'critical' : 'neutral'}
      />
      <MetricCard
        label="Verified outputs"
        value={verified !== undefined ? String(verified) : '—'}
        detail={missions ? 'missions verified' : NO_SIGNAL}
        tone={verified !== undefined && verified > 0 ? 'positive' : 'neutral'}
      />
      <MetricCard
        label="Cost today"
        value={costToday !== null ? formatUsd(costToday) : '—'}
        detail={
          missions
            ? missionsTouchedToday
              ? `${missionsTouchedToday} mission${missionsTouchedToday === 1 ? '' : 's'} active today`
              : 'no mission activity today'
            : NO_SIGNAL
        }
      />
      <MetricCard
        label="Deployment health"
        value={health ? 'Online' : 'Offline'}
        detail={health ? `orchestrator · checked ${relativeTime(health.time)}` : 'orchestrator unreachable'}
        tone={health ? 'positive' : 'critical'}
      />
    </div>
  );
}
