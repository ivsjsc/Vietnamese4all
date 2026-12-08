import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@v4a/api-contracts',
    '@v4a/constants',
    '@v4a/content-engine',
    '@v4a/schemas',
    '@v4a/shared-types',
    '@v4a/utils',
  ],
  reactStrictMode: true,
};

export default nextConfig;
