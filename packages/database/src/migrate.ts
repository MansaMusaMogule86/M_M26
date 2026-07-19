import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
// Load the repository-root .env (cwd is this package when run via pnpm --filter).
config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getPool } from './client.js';

const migrationsDir = resolve(process.cwd(), '../../supabase/migrations');
const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();
const pool = getPool();
await pool.query(
  'create table if not exists schema_migrations (filename text primary key, applied_at timestamptz not null default now())',
);
for (const file of files) {
  const already = await pool.query('select 1 from schema_migrations where filename=$1', [file]);
  if (already.rowCount) continue;
  const sql = await readFile(resolve(migrationsDir, file), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(sql);
    await client.query('insert into schema_migrations(filename) values($1)', [file]);
    await client.query('commit');
    console.log(`Applied ${file}`);
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}
await pool.end();
