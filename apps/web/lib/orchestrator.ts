import { z } from 'zod';
import { getSession } from './auth';

/**
 * Server-side data client for the MOGULS OS orchestrator API.
 *
 * Contract notes for page workstreams:
 * - Every function is server-only (uses `cache: 'no-store'` fetch). Never import
 *   this module from a client component.
 * - Every function returns `null` on ANY failure (network down, non-2xx, schema
 *   mismatch). Callers must handle `null` as the honest "backend offline" state.
 * - Schemas are loose: unknown keys from the backend are passed through, so
 *   additive backend changes do not break parsing.
 * - Organization and user identity come from server-side session, never from env vars.
 */

function baseUrl(): string {
  return process.env.MOGULS_API_URL ?? 'http://localhost:4000';
}

async function identityHeaders(): Promise<Record<string, string>> {
  const session = await getSession();
  if (!session.user || !session.organization) {
    throw new Error('Not authenticated: cannot call orchestrator API');
  }
  return {
    'x-organization-id': session.organization.id,
    'x-user-id': session.user.id,
  };
}

async function get<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const headers = await identityHeaders();
    const response = await fetch(`${baseUrl()}${path}`, {
      headers,
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    const parsed = schema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch (error) {
    console.error('[Orchestrator] API call failed:', error);
    return null;
  }
}

function withQuery(path: string, params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

// ---------------------------------------------------------------------------
// Schemas and types
// ---------------------------------------------------------------------------

export const summarySchema = z.object({
  running: z.number(),
  blocked: z.number(),
  awaiting_approval: z.number(),
  total_mission_cost: z.number(),
  last_activity_at: z.string().nullable(),
});
export type OrchestratorSummary = z.infer<typeof summarySchema>;

export const missionSchema = z.looseObject({
  id: z.string(),
  title: z.string().optional(),
  objective: z.string().optional(),
  status: z.string().optional(),
  mogul: z.string().optional(),
  project_id: z.string().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});
export type Mission = z.infer<typeof missionSchema>;

export const missionTaskSchema = z.looseObject({
  id: z.string(),
  mission_id: z.string().optional(),
  title: z.string().optional(),
  status: z.string().optional(),
});
export type MissionTask = z.infer<typeof missionTaskSchema>;

export const missionEventSchema = z.looseObject({
  id: z.string(),
  mission_id: z.string(),
  task_id: z.string().nullable().optional(),
  event_type: z.string(),
  message: z.string(),
  payload: z.unknown().optional(),
  created_at: z.string(),
});
export type MissionEvent = z.infer<typeof missionEventSchema>;

export const projectSchema = z.looseObject({
  id: z.string(),
  name: z.string().optional(),
  status: z.string().optional(),
});
export type Project = z.infer<typeof projectSchema>;

export const mogulSummarySchema = z.looseObject({
  id: z.string().optional(),
  slug: z.string().optional(),
  name: z.string(),
  role: z.string().optional(),
  team_count: z.number().optional(),
  agent_count: z.number().optional(),
});
export type MogulSummary = z.infer<typeof mogulSummarySchema>;

export const agentSchema = z.looseObject({
  id: z.string(),
  name: z.string().optional(),
  role: z.string().optional(),
  status: z.string().optional(),
});
export type Agent = z.infer<typeof agentSchema>;

export const approvalSchema = z.looseObject({
  id: z.string(),
  state: z.string().optional(),
  mission_id: z.string().optional(),
  created_at: z.string().optional(),
});
export type Approval = z.infer<typeof approvalSchema>;

export const healthSchema = z.looseObject({
  service: z.string(),
  status: z.string(),
  time: z.string(),
});
export type OrchestratorHealth = z.infer<typeof healthSchema>;

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

/** GET /v1/summary — portfolio rollup; the row may be absent, in which case the API 404s and we return null. */
export async function getSummary(): Promise<OrchestratorSummary | null> {
  return get('/v1/summary', summarySchema);
}

/** GET /v1/missions — optionally filtered by status, capped by limit. */
export async function listMissions(status?: string, limit?: number): Promise<{ missions: Mission[] } | null> {
  return get(withQuery('/v1/missions', { status, limit }), z.object({ missions: z.array(missionSchema) }));
}

/** GET /v1/missions/:id — mission detail with its tasks. */
export async function getMission(id: string): Promise<{ mission: Mission; tasks: MissionTask[] } | null> {
  return get(
    `/v1/missions/${encodeURIComponent(id)}`,
    z.object({ mission: missionSchema, tasks: z.array(missionTaskSchema) }),
  );
}

/** GET /v1/missions/:id/events — chronological mission event stream. */
export async function getMissionEvents(id: string): Promise<{ events: MissionEvent[] } | null> {
  return get(
    `/v1/missions/${encodeURIComponent(id)}/events`,
    z.object({ events: z.array(missionEventSchema) }),
  );
}

/** GET /v1/projects */
export async function listProjects(): Promise<{ projects: Project[] } | null> {
  return get('/v1/projects', z.object({ projects: z.array(projectSchema) }));
}

/** GET /v1/moguls — includes team/agent counts. */
export async function listMoguls(): Promise<{ moguls: MogulSummary[] } | null> {
  return get('/v1/moguls', z.object({ moguls: z.array(mogulSummarySchema) }));
}

/** GET /v1/agents */
export async function listAgents(): Promise<{ agents: Agent[] } | null> {
  return get('/v1/agents', z.object({ agents: z.array(agentSchema) }));
}

/** GET /v1/approvals — optionally filtered by state (e.g. 'pending'). */
export async function listApprovals(state?: string): Promise<{ approvals: Approval[] } | null> {
  return get(withQuery('/v1/approvals', { state }), z.object({ approvals: z.array(approvalSchema) }));
}

/** GET /health — liveness probe; null means the orchestrator is unreachable. */
export async function getHealth(): Promise<OrchestratorHealth | null> {
  return get('/health', healthSchema);
}
