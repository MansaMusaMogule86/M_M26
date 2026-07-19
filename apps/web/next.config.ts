import type { NextConfig } from 'next';
import { config } from 'dotenv';
import { resolve } from 'node:path';

// Next only auto-loads apps/web/.env*; pull in the repository-root .env too.
config({ path: resolve(process.cwd(), '../..', '.env'), quiet: true });

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  transpilePackages: ['@moguls/ui', '@moguls/shared-types'],
  poweredByHeader: false,
};

export default nextConfig;
