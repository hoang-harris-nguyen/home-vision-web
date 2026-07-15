import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ChangeScreen } from "./change-screen";
import { Flow3Provider } from "./flow3-provider";
import { createInitialFlow3State, flow3Reducer, classifyChange, previewChange } from "./result-flow-model";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import { ReviewerScreen, VersionScreen } from "./version-review-screen";

describe("Flow 3 controlled change and decision history", () => {
  afterEach(cleanup);
  beforeEach(() => sessionStorage.clear());

  it("previews changed, retained and uncertain items before creating V2", () => {
    render(<Flow3Provider projectId="demo-townhouse"><ChangeScreen projectId="demo-townhouse" /></Flow3Provider>);

    fireEvent.click(screen.getByRole("radio", { name: /Tăng lưu trữ ở bếp/ }));
    fireEvent.click(screen.getByRole("button", { name: "Xem phạm vi và tác động" }));

    expect(screen.getByRole("heading", { name: "Sẽ thay đổi" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Giữ nguyên" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Tác động và chưa chắc" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận và tạo V2" }));
    expect(screen.getByRole("link", { name: "So sánh V1 và V2" })).toBeTruthy();
  });

  it("routes a foundational request to targeted re-brief without a create action", () => {
    render(<Flow3Provider projectId="demo-townhouse"><ChangeScreen projectId="demo-townhouse" /></Flow3Provider>);

    fireEvent.click(screen.getByRole("radio", { name: /Thêm một phòng ngủ/ }));
    fireEvent.click(screen.getByRole("button", { name: "Xem phạm vi và tác động" }));

    expect(screen.getByText("Không tạo phiên bản và không dùng quota.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Xác nhận và tạo V2" })).toBeNull();
    expect(screen.getByRole("link", { name: "Mở lại Home DNA" })).toBeTruthy();
  });

  it("restores a version by moving only the current pointer", async () => {
    let state = createInitialFlow3State("demo-townhouse");
    state = flow3Reducer(state, { type: "PREVIEW_CHANGE", preview: previewChange(classifyChange("storage")) });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    sessionStorage.setItem(flow3StorageKey("demo-townhouse"), serializeFlow3State(state));

    render(<Flow3Provider projectId="demo-townhouse"><VersionScreen projectId="demo-townhouse" /></Flow3Provider>);

    const v2 = await screen.findByRole("article", { name: /V2/ });
    expect(within(v2).getByText("Current")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục V1" }));
    const v1 = screen.getByRole("article", { name: /V1/ });
    expect(within(v1).getByText("Current")).toBeTruthy();
  });

  it("accepts one AGREE, CONCERN, or QUESTION response tied to a version", () => {
    render(<Flow3Provider projectId="demo-townhouse"><ReviewerScreen projectId="demo-townhouse" token="review-demo-townhouse" /></Flow3Provider>);

    fireEvent.click(screen.getByRole("radio", { name: "Cần hỏi lại" }));
    fireEvent.change(screen.getByLabelText("Ghi chú ngắn"), { target: { value: "Cần kiểm tra mặt bàn." } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi phản hồi" }));

    expect(screen.getByText("Phản hồi QUESTION đã được ghi nhận cho V1.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Gửi phản hồi" })).toBeNull();
  });
});
