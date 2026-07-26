import { describe, expect, it } from "vitest";
import nextConfig from "./next.config";

describe("legacy route redirects", () => {
  it("permanently redirects Vietnamese route segments to canonical English routes", async () => {
    const redirects = await nextConfig.redirects?.();

    expect(redirects).toEqual(
      expect.arrayContaining([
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
      ]),
    );
  });
});
