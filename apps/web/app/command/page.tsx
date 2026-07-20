import './command.css';

import { moguls as staticMoguls } from '@/lib/moguls';
import {
  getHealth,
  getMissionEvents,
  getSummary,
  listAgents,
  listApprovals,
  listMissions,
  listMoguls,
  listProjects,
  type Mission,
  type MissionEvent,
} from '@/lib/orchestrator';
import { ActivationState } from '@/components/command/activation-state';
import {
  CommandComposer,
  type ComposerMogul,
  type ComposerProject,
} from '@/components/command/command-composer';
import { EmpirePulse } from '@/components/command/empire-pulse';
import {
  ExecutionTimeline,
  type TimelineEvent,
  type TimelineMission,
} from '@/components/command/execution-timeline';
import {
  isDemoProject,
  missionTitle,
  readString,
  relativeTime,
  statusBadgeClass,
} from '@/components/command/format';
import { MetricStrip } from '@/components/command/metric-strip';
import { MissionsTable } from '@/components/command/missions-table';
import { MogulRail } from '@/components/command/mogul-rail';
import { TrustCenter } from '@/components/command/trust-center';

export const dynamic = 'force-dynamic';

/** MOGULS OS company row from supabase/seed.sql; used when no project scopes the mission. */
const DEFAULT_COMPANY_ID = process.env.DEFAULT_COMPANY_ID ?? '00000000-0000-0000-0000-000000000101';

const TIMELINE_MISSION_LIMIT = 8;

function toTimelineMission(mission: Mission): TimelineMission {
  return {
    id: mission.id,
    title: missionTitle(mission, 80),
    status: readString(mission.status),
    createdAt: readString(mission.created_at),
  };
}

function toTimelineEvent(event: MissionEvent): TimelineEvent {
  let payloadJson: string | null = null;
  if (event.payload !== undefined && event.payload !== null) {
    try {
      payloadJson = JSON.stringify(event.payload, null, 2);
    } catch {
      payloadJson = null;
    }
  }
  return {
    id: event.id,
    eventType: event.event_type,
    message: event.message,
    createdAt: event.created_at ?? null,
    payloadJson,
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

  // Timeline selection: ?mission=<id> auto-expands when it exists; otherwise the
  // most recent mission. A focused mission outside the recent window is prepended.
  const allTimelineMissions = (missions ?? []).map(toTimelineMission);
  let timelineMissions = allTimelineMissions.slice(0, TIMELINE_MISSION_LIMIT);
  let selectedMissionId = timelineMissions[0]?.id ?? null;
  if (focusMissionId) {
    const focused = allTimelineMissions.find((m) => m.id === focusMissionId);
    if (focused) {
      if (!timelineMissions.some((m) => m.id === focused.id)) {
        timelineMissions = [focused, ...timelineMissions.slice(0, TIMELINE_MISSION_LIMIT - 1)];
      }
      selectedMissionId = focused.id;
    }
  }

  const eventsRes = selectedMissionId ? await getMissionEvents(selectedMissionId) : null;
  const initialEvents: TimelineEvent[] | null =
    selectedMissionId === null ? [] : eventsRes ? eventsRes.events.map(toTimelineEvent) : null;

  const composerProjects: ComposerProject[] = (projects ?? []).map((project) => ({
    id: project.id,
    name: readString(project.name) ?? 'Untitled project',
    companyId: readString(project.company_id),
    status: readString(project.status),
    demo: isDemoProject(project),
  }));
  const composerMoguls: ComposerMogul[] = staticMoguls.map((mogul) => ({
    slug: mogul.slug,
    name: mogul.name,
    role: mogul.role,
    glyph: mogul.glyph,
  }));

  const lastActivity =
    summary?.last_activity_at ??
    readString(missions?.[0]?.updated_at) ??
    readString(missions?.[0]?.created_at);

  return (
    <div className="page-stack">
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

      <div className="command-grid">
        <div className="command-main">
          <div id="command-composer">
            <CommandComposer
              projects={composerProjects}
              moguls={composerMoguls}
              defaultCompanyId={DEFAULT_COMPANY_ID}
            />
          </div>
          <ExecutionTimeline
            missions={timelineMissions}
            initialMissionId={selectedMissionId}
            initialEvents={initialEvents}
          />
        </div>
        <aside className="command-rail" aria-label="Trust and workforce readiness">
          <TrustCenter approvals={pendingApprovals} />
          <MogulRail apiMoguls={apiMoguls} />
        </aside>
      </div>

      <EmpirePulse projects={projects} />
      <MissionsTable missions={missions} />
    </div>
  );
}
