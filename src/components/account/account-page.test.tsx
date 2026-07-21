import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { AccountPage } from "./account-page";

type AccountClient = Pick<
  ReturnType<typeof createApiClient>,
  "getSession" | "endSession"
>;

const session = {
  account: {
    id: "00000000-0000-4000-8000-000000000001",
    email: "an@example.com",
    displayName: "An",
    status: "ACTIVE" as const,
  },
  expiresAt: "2026-07-24T00:00:00.000Z",
  csrfToken: "csrf-account",
};

describe("AccountPage", () => {
  afterEach(cleanup);

  it("shows only canonical account and current-session information", async () => {
    const client: AccountClient = {
      getSession: vi.fn().mockResolvedValue(session),
      endSession: vi.fn().mockResolvedValue({ ended: true }),
    };

    render(<AccountPage client={client} />);

    expect(await screen.findByRole("heading", { name: "Tài khoản của bạn" })).toBeTruthy();
    expect(screen.getAllByText("An").length).toBeGreaterThan(0);
    expect(screen.getAllByText("an@example.com").length).toBeGreaterThan(0);
    expect(screen.getByText("Tài khoản đang hoạt động")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Đặt lại mật khẩu" }).getAttribute("href")).toBe(
      "/reset-password",
    );
    expect(screen.queryByText(/thanh toán/i)).toBeNull();
  });

  it("ends the current session through the existing auth client", async () => {
    const onSignedOut = vi.fn();
    const client: AccountClient = {
      getSession: vi.fn().mockResolvedValue(session),
      endSession: vi.fn().mockResolvedValue({ ended: true }),
    };
    render(<AccountPage client={client} onSignedOut={onSignedOut} />);
    const logout = await screen.findByRole("button", { name: "Đăng xuất phiên này" });

    fireEvent.click(logout);

    expect(
      await screen.findByRole("button", { name: "Đang đăng xuất phiên này…" }),
    ).toBeTruthy();
    expect(client.endSession).toHaveBeenCalledOnce();
    expect(onSignedOut).toHaveBeenCalledOnce();
  });

  it("keeps the user on the page and offers retry when logout fails", async () => {
    const onSignedOut = vi.fn();
    const client: AccountClient = {
      getSession: vi.fn().mockResolvedValue(session),
      endSession: vi.fn().mockRejectedValue(new TypeError("Network unavailable")),
    };
    render(<AccountPage client={client} onSignedOut={onSignedOut} />);
    const logout = await screen.findByRole("button", { name: "Đăng xuất phiên này" });

    fireEvent.click(logout);

    expect(
      await screen.findByRole("alert", { name: "Chưa thể đăng xuất" }),
    ).toBeTruthy();
    expect(onSignedOut).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Thử đăng xuất lại" })).toBeTruthy();
  });

  it("fails closed when the session expires", async () => {
    const client: AccountClient = {
      getSession: vi.fn().mockRejectedValue(
        new ApiRequestError(401, "Authentication required", {
          requestId: "account-request",
        }),
      ),
      endSession: vi.fn(),
    };

    render(<AccountPage client={client} />);

    expect(
      await screen.findByRole("heading", { name: "Phiên đăng nhập đã hết hạn" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Đăng nhập lại" }).getAttribute("href")).toBe(
      "/login",
    );
  });
});
