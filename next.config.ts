import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages (Cache Components / Partial Prefetching are not supported with it).
  output: "export",
  images: { unoptimized: true },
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
