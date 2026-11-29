import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@videoai/shared', '@videoai/templates'],
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
