import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getPool } from './client.js';

const seed = await readFile(resolve(process.cwd(), '../../supabase/seed.sql'), 'utf8');
await getPool().query(seed);
await getPool().end();
console.log('Seed complete');
