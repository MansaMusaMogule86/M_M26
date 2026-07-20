import type { PoolClient } from 'pg';
import type { CreateMissionInput } from '@moguls/shared-types';

export async function createMission(
  client: PoolClient,
  args: CreateMissionInput & { organizationId: string; ownerUserId: string },
) {
  const result = await client.query(
    `insert into missions (organization_id, company_id, project_id, owner_user_id, intent_text, execution_mode, max_cost_usd, deadline_at, context)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     returning *`,
    [
      args.organizationId,
      args.companyId,
      args.projectId ?? null,
      args.ownerUserId,
      args.intent,
      args.executionMode,
      args.maxCostUsd,
      args.deadlineAt ?? null,
      args.context,
    ],
  );
  return result.rows[0];
}

export async function listMissions(
  client: PoolClient,
  options: { status?: string | undefined; limit?: number | undefined } = {},
) {
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 200);
  const result = options.status
    ? await client.query('select * from missions where status = $1 order by created_at desc limit $2', [
        options.status,
        limit,
      ])
    : await client.query('select * from missions order by created_at desc limit $1', [limit]);
  return result.rows;
}

export async function getMission(client: PoolClient, id: string) {
  const mission = await client.query('select * from missions where id = $1', [id]);
  const tasks = await client.query('select * from mission_tasks where mission_id = $1 order by created_at', [
    id,
  ]);
  return mission.rows[0] ? { mission: mission.rows[0], tasks: tasks.rows } : null;
}

export async function updateMissionStatus(client: PoolClient, id: string, status: string) {
  const result = await client.query(
    'update missions set status=$2, updated_at=now() where id=$1 returning *',
    [id, status],
  );
  return result.rows[0] ?? null;
}
