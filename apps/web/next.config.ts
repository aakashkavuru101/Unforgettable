import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Transpile workspace packages
  transpilePackages: ['@unforgettable/shared', '@unforgettable/search'],
  experimental: {
    // Required for server actions and App Router features
  },
};

export default nextConfig;
