import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsoleShell } from "./console-shell";

describe("ConsoleShell", () => {
  afterEach(cleanup);

  it("keeps global console navigation distinct and marks the current page", () => {
    render(
      <ConsoleShell
        account={{ displayName: "An", email: "an@example.com" }}
        activePage="account"
        loggingOut={false}
        onLogout={vi.fn()}
      >
        <h1>Tài khoản</h1>
      </ConsoleShell>,
    );

    expect(screen.getByRole("link", { name: "Tổng quan" }).getAttribute("href")).toBe(
      "/console",
    );
    expect(screen.getByRole("link", { name: "Dự án" }).getAttribute("href")).toBe(
      "/console#projects",
    );
    expect(screen.getByRole("link", { name: "Gói & phạm vi" }).getAttribute("href")).toBe(
      "/console#membership",
    );
    expect(screen.getByRole("link", { name: "Tài khoản" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByText("an@example.com")).toBeTruthy();
  });
});
