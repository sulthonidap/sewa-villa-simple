import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hasil build mandiri (server.js + node_modules minimal) untuk image Docker yang kecil.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
