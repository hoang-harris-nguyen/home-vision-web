import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HomeDnaFlow } from "./home-dna-flow";

describe("HomeDnaFlow", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  it("moves through the five stages and accepts explicit unknown site data", async () => {
    render(<HomeDnaFlow />);

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const lifestyleHeading = screen.getByText("Cách gia đình sống");
    await waitFor(() => expect(document.activeElement).toBe(lifestyleHeading));
    fireEvent.click(screen.getByRole("checkbox", { name: "Nấu ăn thường xuyên" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    fireEvent.click(screen.getByRole("checkbox", { name: "Không gian sinh hoạt chung" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Lưu trữ gọn gàng" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Riêng tư khi cần" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    fireEvent.click(screen.getByRole("radio", { name: "Đã có đất" }));
    fireEvent.click(screen.getByRole("radio", { name: "Tôi chưa biết kích thước" }));
    fireEvent.click(screen.getByRole("radio", { name: "Chưa quyết định số tầng" }));
    fireEvent.click(screen.getByRole("radio", { name: "Chưa xác định ngân sách" }));
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }));

    expect(
      screen.getByRole("heading", { name: "Home Vision đang hiểu gì về gia đình bạn?" }),
    ).toBeTruthy();
    expect(screen.getByText("Kích thước khu đất chưa được cung cấp")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Đúng, dùng thông tin này để phân tích",
      }),
    );
    const resultHeading = screen.getByRole("heading", {
      name: "Gia đình bạn đã có một nền tảng để thảo luận.",
    });
    await waitFor(() => expect(document.activeElement).toBe(resultHeading));
  });

  it("shows field-level guidance instead of advancing with missing data", () => {
    render(<HomeDnaFlow />);

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    expect(screen.getByRole("alert").textContent).toContain(
      "Chọn quy mô gia đình để tiếp tục.",
    );
    expect(screen.getByText("Gia đình và người cùng quyết định")).toBeTruthy();
  });
});
