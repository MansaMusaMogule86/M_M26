import type { PoolClient } from 'pg';

export async function listAgents(client: PoolClient) {
  const result = await client.query(
    `select a.*, m.name as mogul_name, m.slug as mogul_slug, t.name as team_name
     from agents a
     left join moguls m on m.id = a.mogul_id
     left join teams t on t.id = a.team_id
     order by m.slug, t.name, a.name`,
  );
  return result.rows;
}
