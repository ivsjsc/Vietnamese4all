import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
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
