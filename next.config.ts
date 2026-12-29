import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Dynamic auth + SQLite; disable cacheComponents for predictable SSR */
  cacheComponents: false,
  async redirects() {
    return [
      { source: "/api-docs", destination: "/api-docs.html", permanent: false },
      { source: "/api-docs/", destination: "/api-docs.html", permanent: false },
    ];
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
