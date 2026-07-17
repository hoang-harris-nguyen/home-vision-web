import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Flow3Provider } from "./flow3-provider";
import { Flow3RouteGuard } from "./flow3-route-guard";

const replace = vi.fn();
let pathname = "/projects/demo-townhouse/versions";

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ replace }),
}));

describe("Flow3RouteGuard", () => {
  afterEach(cleanup);
  beforeEach(() => {
    sessionStorage.clear();
    replace.mockClear();
    pathname = "/projects/demo-townhouse/versions";
  });

  it("redirects a direct URL that is ahead of canonical lifecycle state", async () => {
    render(<Flow3Provider projectId="demo-townhouse"><Flow3RouteGuard><p>Page</p></Flow3RouteGuard></Flow3Provider>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/projects/demo-townhouse/analysis"));
  });

  it("keeps the canonical route without redirecting", async () => {
    pathname = "/projects/demo-townhouse/analysis";
    render(<Flow3Provider projectId="demo-townhouse"><Flow3RouteGuard><p>Page</p></Flow3RouteGuard></Flow3Provider>);
    await waitFor(() => expect(document.body.textContent).toContain("Page"));
    expect(replace).not.toHaveBeenCalled();
  });
});
