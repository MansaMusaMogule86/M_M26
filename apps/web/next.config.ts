import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  transpilePackages: ['@moguls/ui', '@moguls/shared-types'],
  poweredByHeader: false,
};

export default nextConfig;
