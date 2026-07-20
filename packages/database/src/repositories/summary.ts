import type { PoolClient } from 'pg';

export async function getMissionControlSummary(client: PoolClient) {
  const result = await client.query('select * from mission_control_summary');
  return (
    result.rows[0] ?? {
      running_missions: 0,
      blocked_missions: 0,
      awaiting_approval: 0,
      total_mission_cost: 0,
      last_activity_at: null,
    }
  );
}
