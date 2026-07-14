import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Turbopack scoped to this independent repository. The developer
  // machine has unrelated parent lockfiles that Next.js must not treat as
  // part of the application workspace.
  // Source: node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.md
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
