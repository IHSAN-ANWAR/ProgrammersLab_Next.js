/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for Hostinger shared hosting
  output: 'export',
  
  // Disable image optimization for static export
  images: {
    unoptimized: true,
  },
  
  // Add trailing slashes for better Apache compatibility
  trailingSlash: true,
  
  /* config options here */
  experimental: {
    agentFeedback: true,
    webpackMemoryOptimizations: true,
    cpus: 1,
  },
  
  // Disable source maps in production to save memory
  productionBrowserSourceMaps: false,
  
  // Skip TypeScript type-checking during build to save memory
  typescript: {
    ignoreBuildErrors: true,
  },
  
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
