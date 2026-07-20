import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/api/client/api-client";
import { EmailVerification } from "./email-verification";

const activeSession = {
  account: {
    id: "1",
    email: "person@example.com",
    displayName: "Test Person",
    status: "ACTIVE" as const,
  },
  expiresAt: "2026-07-24T00:00:00Z",
  csrfToken: "csrf",
};

describe("EmailVerification", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("should remove the fragment before verifying and render success without token leakage", async () => {
    window.history.pushState(null, "", "/verify-email#token=secret-token");
    const client = {
      verifyEmail: vi.fn(async () => activeSession),
      getSession: vi.fn(async () => activeSession),
    };
    render(<EmailVerification client={client} />);
    await waitFor(() => expect(screen.getByRole("status")).toBeTruthy());
    expect(window.location.hash).toBe("");
    expect(document.body.textContent).not.toContain("secret-token");
    expect(client.verifyEmail).toHaveBeenCalledWith({ token: "secret-token" });
    expect(client.getSession).not.toHaveBeenCalled();
  });

  it("should restore the verified state from the server session after refresh", async () => {
    window.history.pushState(null, "", "/verify-email");
    const client = {
      verifyEmail: vi.fn(async () => activeSession),
      getSession: vi.fn(async () => activeSession),
    };

    render(<EmailVerification client={client} />);

    await waitFor(() => expect(screen.getByRole("status")).toBeTruthy());
    expect(client.getSession).toHaveBeenCalledOnce();
    expect(client.verifyEmail).not.toHaveBeenCalled();
  });

  it("should show the generic invalid state when no live session exists", async () => {
    window.history.pushState(null, "", "/verify-email");
    const client = {
      verifyEmail: vi.fn(async () => activeSession),
      getSession: vi.fn(async () => {
        throw new ApiRequestError(401, "Unauthenticated", {
          requestId: "request-1",
        });
      }),
    };

    render(<EmailVerification client={client} />);

    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(screen.getByRole("alert").textContent).toContain("không hợp lệ");
  });

  it("should show the rate-limit state for a 429 verification response", async () => {
    window.history.pushState(null, "", "/verify-email#token=limited");
    const client = {
      verifyEmail: vi.fn(async () => {
        throw new ApiRequestError(429, "Rate limited", {
          requestId: "request-2",
        });
      }),
      getSession: vi.fn(async () => activeSession),
    };

    render(<EmailVerification client={client} />);

    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(screen.getByRole("alert").textContent).toContain("quá nhiều lần");
  });
});
