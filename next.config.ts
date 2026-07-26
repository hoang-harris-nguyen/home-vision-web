import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Turbopack scoped to this independent repository. The developer
  // machine has unrelated parent lockfiles that Next.js must not treat as
  // part of the application workspace.
  // Source: node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.md
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/auth/dang-ky",
        destination: "/register",
        permanent: true,
      },
      {
        source: "/auth/register",
        destination: "/register",
        permanent: true,
      },
      {
        source: "/auth/reset-password",
        destination: "/reset-password",
        permanent: true,
      },
      {
        source: "/auth/verify-email",
        destination: "/verify-email",
        permanent: true,
      },
      {
        source: "/bat-dau/:path*",
        destination: "/get-started/:path*",
        permanent: true,
      },
      {
        source: "/du-an/:projectId/phan-tich",
        destination: "/projects/:projectId/analysis",
        permanent: true,
      },
      {
        source: "/du-an/:projectId/ket-qua",
        destination: "/projects/:projectId/results",
        permanent: true,
      },
      {
        source: "/du-an/:projectId/thay-doi",
        destination: "/projects/:projectId/changes",
        permanent: true,
      },
      {
        source: "/du-an/:projectId/phien-ban",
        destination: "/projects/:projectId/versions",
        permanent: true,
      },
      {
        source: "/du-an/:path*",
        destination: "/projects/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
