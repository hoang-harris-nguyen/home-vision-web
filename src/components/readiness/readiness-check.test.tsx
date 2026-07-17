import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ReadinessCheck } from "./readiness-check";

describe("ReadinessCheck", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  it("moves through the three questions and keeps answers when going back", async () => {
    render(<ReadinessCheck />);

    const homeTypeRadio = screen.getByRole("radio", { name: "Nhà phố" });
    homeTypeRadio.focus();
    fireEvent.click(homeTypeRadio);

    expect(document.activeElement).toBe(homeTypeRadio);

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const stageLegend = screen.getByText("Bạn đang ở giai đoạn nào?");
    await waitFor(() => expect(document.activeElement).toBe(stageLegend));

    fireEvent.click(screen.getByRole("button", { name: "Quay lại" }));

    expect(
      (screen.getByRole("radio", { name: "Nhà phố" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });

  it("shows a qualified result after three in-scope answers", () => {
    render(<ReadinessCheck />);

    fireEvent.click(screen.getByRole("radio", { name: "Nhà phố" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(
      screen.getByRole("radio", {
        name: "Đang tìm hiểu về ngôi nhà",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(
      screen.getByRole("radio", {
        name: "Diễn đạt và thống nhất nhu cầu",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Xem kết quả" }));

    expect(
      screen.getByRole("heading", {
        name: "Home Vision phù hợp với giai đoạn hiện tại của bạn.",
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Xem Home Vision Brief mẫu" }),
    ).toHaveProperty("pathname", "/");
    expect(
      screen.getByRole("link", { name: "Bắt đầu làm rõ nhu cầu" }),
    ).toHaveProperty("pathname", "/auth/register");
    const resultSummary = screen.getByText("Dự án").closest("dl")?.textContent;
    expect(resultSummary?.includes("Nhà phố")).toBe(true);
    expect(resultSummary?.includes("Đang tìm hiểu về ngôi nhà")).toBe(true);
    expect(resultSummary?.includes("Diễn đạt và thống nhất nhu cầu")).toBe(true);
  });

  it("stops an unsupported home type with a clear next action", () => {
    render(<ReadinessCheck />);

    fireEvent.click(screen.getByRole("radio", { name: "Biệt thự" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    expect(
      screen.getByRole("heading", {
        name: "Home Vision chưa phù hợp với loại dự án này.",
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Điều chỉnh câu trả lời" }),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Bắt đầu làm rõ nhu cầu" })).toBeNull();
    expect(screen.getByText("Dự án").closest("dl")?.textContent?.includes("Biệt thự")).toBe(true);
  });

  it("reflects the current answer beside the active question", () => {
    render(<ReadinessCheck />);

    fireEvent.click(screen.getByRole("radio", { name: "Nhà phố" }));

    expect(
      screen
        .getByRole("region", { name: "Home Vision đang hiểu" })
        .textContent?.includes("Nhà phố"),
    ).toBe(true);
  });

  it("places the primary action before the secondary action in reading order", () => {
    render(<ReadinessCheck />);

    const primary = screen.getByRole("button", { name: "Tiếp tục" });
    const secondary = screen.getByRole("link", { name: "Về trang chủ" });

    expect(
      primary.compareDocumentPosition(secondary) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders the same readiness flow in English", () => {
    render(<ReadinessCheck locale="en" />);

    expect(
      screen.getByRole("heading", { name: "Check your fit" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: "Townhouse" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Continue" })).toBeTruthy();
  });
});
