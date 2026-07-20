import type { PoolClient } from 'pg';

export async function listApprovals(client: PoolClient, options: { state?: string | undefined } = {}) {
  const result = options.state
    ? await client.query('select * from approvals where state = $1 order by created_at desc', [options.state])
    : await client.query('select * from approvals order by created_at desc');
  return result.rows;
}

export async function decideApproval(
  client: PoolClient,
  id: string,
  decision: 'approved' | 'rejected',
  decidedBy: string,
  reason?: string,
) {
  const result = await client.query(
    `update approvals
     set state = $2, decided_by = $3, decision_reason = $4, resolved_at = now()
     where id = $1 and state = 'pending'
     returning *`,
    [id, decision, decidedBy, reason ?? null],
  );
  return result.rows[0] ?? null;
}
