import type { PoolClient } from 'pg';

export async function insertMissionEvent(
  client: PoolClient,
  event: {
    organizationId: string;
    missionId?: string | null;
    taskId?: string | null;
    eventType: string;
    message: string;
    payload?: unknown;
  },
) {
  const result = await client.query(
    `insert into mission_events (organization_id, mission_id, task_id, event_type, message, payload)
     values ($1,$2,$3,$4,$5,$6) returning *`,
    [
      event.organizationId,
      event.missionId ?? null,
      event.taskId ?? null,
      event.eventType,
      event.message,
      event.payload ?? {},
    ],
  );
  return result.rows[0];
}

export async function listMissionEvents(client: PoolClient, missionId: string, limit = 100) {
  const capped = Math.min(Math.max(limit, 1), 500);
  const result = await client.query(
    'select * from mission_events where mission_id = $1 order by created_at asc limit $2',
    [missionId, capped],
  );
  return result.rows;
}
