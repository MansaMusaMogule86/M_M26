import type { PoolClient } from 'pg';

export async function listCompanies(client: PoolClient) {
  const result = await client.query('select * from companies order by created_at desc');
  return result.rows;
}

export async function getCompany(client: PoolClient, id: string) {
  const result = await client.query('select * from companies where id = $1 limit 1', [id]);
  return result.rows[0] ?? null;
}
