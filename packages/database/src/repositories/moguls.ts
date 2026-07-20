import type { PoolClient } from 'pg';

export async function listMoguls(client: PoolClient) {
  const result = await client.query(
    `select m.*,
            count(distinct t.id) as team_count,
            count(distinct a.id) as agent_count
     from moguls m
     left join teams t on t.mogul_id = m.id
     left join agents a on a.mogul_id = m.id
     group by m.id
     order by m.slug`,
  );
  return result.rows;
}
