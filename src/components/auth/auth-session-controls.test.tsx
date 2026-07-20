import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthSessionControls } from "./auth-session-controls";

const session = {
  account: {
    id: "00000000-0000-4000-8000-000000000001",
    email: "owner@example.com",
    displayName: "Nguyễn Văn A",
    status: "ACTIVE" as const,
  },
  expiresAt: "2026-07-24T00:00:00.000Z",
  csrfToken: "csrf-in-memory",
};

describe("AuthSessionControls", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it("shows the signed-in account and calls CSRF-protected logout", async () => {
    const client = {
      getSession: vi.fn().mockResolvedValue(session),
      endSession: vi.fn().mockResolvedValue({ ended: true }),
    };
    render(<AuthSessionControls client={client} />);

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain(
        "Nguyễn Văn A",
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
    await waitFor(() => expect(client.endSession).toHaveBeenCalledOnce());
    expect(screen.getByRole("status").textContent).toContain("Chưa đăng nhập");
    expect(screen.getByRole("link", { name: "Đăng nhập" }).getAttribute("href")).toBe(
      "/login",
    );
  });

  it("treats an unauthenticated session response as signed out", async () => {
    const client = {
      getSession: vi.fn().mockRejectedValue(new Error("unauthorized")),
      endSession: vi.fn(),
    };
    render(<AuthSessionControls client={client} />);

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Chưa đăng nhập"),
    );
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toBeTruthy();
  });

  it("uses the stored locale for session controls", async () => {
    localStorage.setItem("home-vision-locale", "en");
    const client = {
      getSession: vi.fn().mockRejectedValue(new Error("unauthorized")),
      endSession: vi.fn(),
    };

    render(<AuthSessionControls client={client} />);

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain("Not signed in"),
    );
    expect(screen.getByRole("link", { name: "Sign in" })).toBeTruthy();
  });
});
