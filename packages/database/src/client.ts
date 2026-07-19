import { Pool, type PoolClient, type QueryResultRow } from 'pg';

let pool: Pool | null = null;

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not configured.');
    pool = new Pool({ connectionString, max: Number(process.env.DATABASE_POOL_MAX ?? 20) });
  }
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []) {
  return getPool().query<T>(text, values);
}

export async function withTenant<T>(
  context: { organizationId: string; userId: string; serviceRole?: boolean },
  fn: (client: PoolClient) => Promise<T>,
) {
  const client = await getPool().connect();
  try {
    await client.query('begin');
    await client.query("select set_config('app.organization_id', $1, true)", [context.organizationId]);
    await client.query("select set_config('app.user_id', $1, true)", [context.userId]);
    await client.query("select set_config('app.service_role', $1, true)", [
      context.serviceRole ? 'true' : 'false',
    ]);
    const result = await fn(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}
