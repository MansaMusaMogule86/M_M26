import './command.css';

import { moguls as staticMoguls } from '@/lib/moguls';
import {
  getHealth,
  getMission,
  getMissionEvents,
  getSummary,
  listAgents,
  listApprovals,
  listMissions,
  listMoguls,
  listProjects,
  type Mission,
  type MissionEvent,
  type MissionTask,
} from '@/lib/orchestrator';
import { CompanyContextRail } from '@/components/command/company-context-rail';
import { IntelligenceCanvas } from '@/components/command/intelligence-canvas';
import { LiveExecutionRail } from '@/components/command/live-execution-rail';
import {
  isDemoProject,
  missionTitle,
  readString,
  relativeTime,
  statusBadgeClass,
} from '@/components/command/format';
import { MetricStrip } from '@/components/command/metric-strip';
import { MissionsTable } from '@/components/command/missions-table';
import { ActivationState } from '@/components/command/activation-state';

export const dynamic = 'force-dynamic';

/** MOGULS OS company row from supabase/seed.sql; used when no project scopes the mission. */
const DEFAULT_COMPANY_ID = process.env.DEFAULT_COMPANY_ID ?? '00000000-0000-0000-0000-000000000101';

interface TimelineMission {
  id: string;
  title: string;
  status: string;
  createdAt: string | null;
}

function toTimelineMission(mission: Mission): TimelineMission {
  return {
    id: mission.id,
    title: missionTitle(mission, 80),
    status: readString(mission.status) ?? 'unknown',
    createdAt: readString(mission.created_at),
  };
}

export default async function MissionControlPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const focusParam = params.mission;
  const focusMissionId = typeof focusParam === 'string' ? focusParam : null;

  // Fetch all data in parallel
  const [health, summary, missionsRes, projectsRes, mogulsRes, approvalsRes, agentsRes] = await Promise.all([
    getHealth(),
    getSummary(),
    listMissions(undefined, 50),
    listProjects(),
    listMoguls(),
    listApprovals('pending'),
    listAgents(),
  ]);

  const missions = missionsRes?.missions ?? null;
  const projects = projectsRes?.projects ?? null;
  const apiMoguls = mogulsRes?.moguls ?? null;
  const pendingApprovals = approvalsRes?.approvals ?? null;
  const agents = agentsRes?.agents ?? null;

  const backendOffline = health === null && missions === null && projects === null;
  const hasData = (missions?.length ?? 0) > 0 || (projects?.length ?? 0) > 0;

  // Determine active mission for execution rail
  let activeMission: Mission | null = null;
  let activeMissionTasks: MissionTask[] | null = null;
  let activeMissionEvents: MissionEvent[] | null = null;

  if (focusMissionId && missions) {
    const missionDetail = await getMission(focusMissionId);
    if (missionDetail) {
      activeMission = missionDetail.mission;
      activeMissionTasks = missionDetail.tasks;
      const eventsRes = await getMissionEvents(focusMissionId);
      activeMissionEvents = eventsRes?.events ?? null;
    }
  } else if (missions && missions.length > 0) {
    // Most recent mission
    const mostRecent = missions[0];
    if (mostRecent) {
      const missionDetail = await getMission(mostRecent.id);
      if (missionDetail) {
        activeMission = missionDetail.mission;
        activeMissionTasks = missionDetail.tasks;
        const eventsRes = await getMissionEvents(mostRecent.id);
        activeMissionEvents = eventsRes?.events ?? null;
      }
    }
  }

  const lastActivity =
    summary?.last_activity_at ??
    readString(missions?.[0]?.updated_at) ??
    readString(missions?.[0]?.created_at);

  return (
    <div className="page-stack">
      {/* Page Header */}
      <header className="page-header">
        <span className="eyebrow">Mansa Command</span>
        <h1>Mission Control</h1>
        <p>
          Issue governed missions, watch them plan and execute, and hold the trust boundary — the command
          surface of the company.
        </p>
        <div className="command-header-meta">
          <span className={statusBadgeClass(health ? 'live' : 'blocked')}>
            {health ? 'Orchestrator online' : 'Orchestrator offline'}
          </span>
          <span className="status-badge status-approval">Shadow mode</span>
          <span className="mm-chip">Last activity: {relativeTime(lastActivity)}</span>
        </div>
      </header>

      {/* Activation or Metric Strip */}
      {backendOffline || !hasData ? (
        <ActivationState offline={backendOffline} />
      ) : (
        <MetricStrip
          projects={projects}
          missions={missions}
          agents={agents}
          pendingApprovalCount={pendingApprovals?.length ?? null}
          summary={summary}
          health={health}
        />
      )}

      {/* Three-rail Command Intelligence Layout */}
      <div className="command-three-rail">
        {/* Left Rail: Company Context */}
        <CompanyContextRail
          projects={projects?.map((p) => ({ ...p, demo: isDemoProject(p) })) ?? null}
          missions={missions?.map((m) => ({ ...m, demo: false })) ?? null}
          approvals={pendingApprovals}
        />

        {/* Center: Intelligence Canvas */}
        <IntelligenceCanvas
          projects={projects ?? null}
          activeMission={activeMission}
          events={activeMissionEvents}
          onSendIntent={(intent, options) => {
            // This will be handled by client-side navigation to trigger the composer
            console.log('Intent:', intent, options);
          }}
        />

        {/* Right Rail: Live Execution */}
        <LiveExecutionRail
          activeMission={activeMission}
          events={activeMissionEvents}
          tasks={activeMissionTasks}
          approvals={pendingApprovals}
          agents={agents}
          health={health}
          summary={summary}
        />
      </div>

      {/* Empire Pulse and Missions Table (below the fold) */}
      <div style={{ marginTop: 32 }}>
        <h2 className="section-heading">Empire Pulse</h2>
        {/* EmpirePulse component would go here */}
      </div>

      <div style={{ marginTop: 32 }}>
        <h2 className="section-heading">Recent Missions</h2>
        <MissionsTable missions={missions} />
      </div>
    </div>
  );
}
