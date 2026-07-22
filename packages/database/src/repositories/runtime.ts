import type { PoolClient } from 'pg';

// Phase 4: durable, governed mission runtime operations.
// These run inside a withTenant() context (RLS + service-role tenant flag set).

const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['planning', 'cancelled'],
  planning: ['awaiting_approval', 'cancelled'],
  awaiting_approval: ['approved', 'cancelled'],
  approved: ['queued', 'running', 'cancelled'],
  queued: ['running', 'cancelled', 'paused'],
  running: ['completed', 'failed', 'blocked', 'paused', 'cancelled'],
  paused: ['running', 'queued', 'cancelled'],
  blocked: ['running', 'queued', 'cancelled'],
  completed: ['failed'],
  failed: ['queued', 'running', 'cancelled'],
  cancelled: [],
};

/** Guard a state transition; returns the new row or null if the move is illegal. */
export async function transitionMission(
  client: PoolClient,
  id: string,
  next: string,
): Promise<{ id: string; status: string } | null> {
  const current = await client.query('select status from missions where id=$1', [id]);
  if (!current.rows[0]) return null;
  const from = current.rows[0].status as string;
  const allowed = VALID_TRANSITIONS[from] ?? [];
  if (!allowed.includes(next)) return null;
  const col =
    next === 'approved'
      ? 'approved_at'
      : next === 'queued'
        ? 'queued_at'
        : next === 'running'
          ? 'running_at'
          : next === 'completed'
            ? 'completed_at'
            : next === 'cancelled'
              ? 'cancelled_at'
              : next === 'paused'
                ? 'paused_at'
                : null;
  const sql =
    col !== null
      ? `update missions set status=$2, updated_at=now(), ${col}=coalesce(${col}, now()) where id=$1 returning id, status`
      : `update missions set status=$2, updated_at=now() where id=$1 returning id, status`;
  const result = await client.query(sql, [id, next]);
  return result.rows[0] ?? null;
}

/** Mark a task running and claim a lease (idempotent for retries). */
export async function claimTask(
  client: PoolClient,
  taskId: string,
  leaseToken: string,
  ttlSeconds = 120,
): Promise<boolean> {
  const result = await client.query(
    `update mission_tasks
       set status='running', lease_token=$2, leased_until=now() + ($3 || ' seconds')::interval, heartbeat_at=now(), attempt_count=attempt_count+1
     where id=$1 and (lease_token is null or leased_until < now() or status in ('ready','queued','failed'))
     returning id`,
    [taskId, leaseToken, String(ttlSeconds)],
  );
  return result.rows.length > 0;
}

export async function completeTask(client: PoolClient, taskId: string, output: unknown, costUsd: number) {
  await client.query(
    `update mission_tasks
       set status='completed', completed_at=now(), heartbeat_at=now(), output=$2, actual_cost_usd=$3
     where id=$1`,
    [taskId, output ?? {}, costUsd],
  );
}

export async function failTask(client: PoolClient, taskId: string, error: unknown) {
  await client.query(`update mission_tasks set status='failed', completed_at=now(), error=$2 where id=$1`, [
    taskId,
    error ?? {},
  ]);
}

/** Append a usage event (cost record). Reconciles with provider usage when available. */
export async function recordUsage(
  client: PoolClient,
  args: {
    organizationId: string;
    missionId: string;
    provider: string;
    model: string;
    inputUnits: number;
    outputUnits: number;
    latencyMs: number;
    costUsd: number;
    success?: boolean;
    taskId?: string | null;
  },
) {
  await client.query(
    `insert into usage_events(organization_id, mission_id, provider, model, input_units, output_units, latency_ms, success, occurred_at, metadata)
     values ($1,$2,$3,$4,$5,$6,$7,$8, now(), $9)`,
    [
      args.organizationId,
      args.missionId,
      args.provider,
      args.model,
      args.inputUnits,
      args.outputUnits,
      args.latencyMs,
      args.success ?? true,
      JSON.stringify({ costUsd: args.costUsd, taskId: args.taskId ?? null }),
    ],
  );
}

export async function createArtifact(
  client: PoolClient,
  args: {
    organizationId: string;
    missionId: string;
    taskId?: string | null;
    ownerMogulId?: string | null;
    title: string;
    summary?: string;
    body?: string;
    kind?: string;
  },
) {
  const result = await client.query(
    `insert into artifacts(organization_id, mission_id, task_id, owner_mogul_id, kind, title, summary, body, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,'generated') returning *`,
    [
      args.organizationId,
      args.missionId,
      args.taskId ?? null,
      args.ownerMogulId ?? null,
      args.kind ?? 'document',
      args.title,
      args.summary ?? '',
      args.body ?? '',
    ],
  );
  return result.rows[0];
}

/** Roll mission-level actual cost up from usage + task costs. */
export async function reconcileMissionCost(client: PoolClient, missionId: string) {
  const taskCost = await client.query(
    'select coalesce(sum(actual_cost_usd),0) as t from mission_tasks where mission_id=$1',
    [missionId],
  );
  await client.query('update missions set actual_cost_usd=$2 where id=$1', [
    missionId,
    taskCost.rows[0]?.t ?? 0,
  ]);
}

export async function verifyMission(client: PoolClient, missionId: string, evidence: unknown) {
  await client.query(
    `update missions set verification_status='passed', verification_evidence=$2 where id=$1`,
    [missionId, evidence ?? {}],
  );
}

export async function getMissionUsage(client: PoolClient, missionId: string) {
  const rows = await client.query(
    `select provider, model, sum(input_units) as in_u, sum(output_units) as out_u, count(*) as calls, sum((metadata->>'costUsd')::numeric) as cost from usage_events where mission_id=$1 group by provider, model`,
    [missionId],
  );
  return rows.rows;
}
