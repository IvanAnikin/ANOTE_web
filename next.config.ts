import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimise barrel imports for tree-shaking
  experimental: {
    optimizePackageImports: ["framer-motion"],
    // src/proxy.ts runs on /api too, and Next buffers request bodies for it up
    // to this size (default 10 MB) and silently cuts off the rest. Whole
    // recordings from the phone for speaker recognition are up to 95 MB.
    proxyClientMaxBodySize: "100mb",
  },
  // Image optimisation: serve modern formats
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
