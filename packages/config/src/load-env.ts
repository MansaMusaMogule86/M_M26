import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

// Loads the repository-root .env regardless of the caller's working directory
// (src/ and dist/ sit at the same depth, so this resolves in dev and after build).
// Import for side effects before any module that reads process.env.
config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)), quiet: true });
