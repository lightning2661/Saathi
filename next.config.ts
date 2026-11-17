import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Images are static assets served by the Worker. The default optimizer needs
  // an image service that the Workers runtime does not provide, and unoptimized
  // keeps every byte on our own origin.
  images: { unoptimized: true },
};

export default nextConfig;
