import type { PoolClient } from 'pg';

export async function appendAuditEvent(
  client: PoolClient,
  event: {
    organizationId: string;
    actorType: string;
    actorId: string;
    action: string;
    reason?: string | undefined;
    entityType?: string;
    entityId?: string;
    missionId?: string;
    taskId?: string;
    inputRefs?: unknown;
    result?: unknown;
    costUsd?: number;
  },
) {
  const result = await client.query(
    `insert into audit_events (organization_id, actor_type, actor_id, action, reason, entity_type, entity_id, mission_id, task_id, input_refs, result, cost_usd)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning *`,
    [
      event.organizationId,
      event.actorType,
      event.actorId,
      event.action,
      event.reason ?? null,
      event.entityType ?? null,
      event.entityId ?? null,
      event.missionId ?? null,
      event.taskId ?? null,
      event.inputRefs ?? {},
      event.result ?? {},
      event.costUsd ?? 0,
    ],
  );
  return result.rows[0];
}
