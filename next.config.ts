import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Every route is auth/DB driven; validation only runs where `instant` is set explicitly.
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
};

export default nextConfig;
