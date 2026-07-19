import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
// Load the repository-root .env (cwd is this package when run via pnpm --filter).
config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getPool } from './client.js';

const seed = await readFile(resolve(process.cwd(), '../../supabase/seed.sql'), 'utf8');
await getPool().query(seed);
await getPool().end();
console.log('Seed complete');
