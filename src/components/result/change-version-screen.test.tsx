import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mockUuid } from "@/api/mock-contract";
import { ChangeScreen } from "./change-screen";
import { Flow3Provider } from "./flow3-provider";
import { createInitialFlow3State, flow3Reducer, classifyChange } from "./result-flow-model";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import { OwnerReviewScreen, ReviewerScreen, VersionScreen } from "./version-review-screen";

function overallConfirmed() {
  let state = createInitialFlow3State("demo-townhouse");
  state = flow3Reducer(state, { type: "START_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  return flow3Reducer(state, { type: "SET_OVERALL", value: "CONFIRMED" });
}

function seed(state = overallConfirmed()) {
  sessionStorage.setItem(flow3StorageKey("demo-townhouse"), serializeFlow3State(state));
}

async function finishHydration() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("Flow 3 controlled change and decision history", () => {
  const reviewToken = "rv_0123456789abcdefghijklmn";
  afterEach(cleanup);
  beforeEach(() => sessionStorage.clear());

  it("previews changed, retained and uncertain items before creating V2", async () => {
    seed();
    render(<Flow3Provider projectId="demo-townhouse"><ChangeScreen projectId="demo-townhouse" /></Flow3Provider>);
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: /Tăng lưu trữ ở bếp/ }));
    fireEvent.click(screen.getByRole("button", { name: "Xem phạm vi và tác động" }));

    const previewHeading = screen.getByRole("heading", { name: "Tăng lưu trữ ở bếp" });
    expect(document.activeElement).toBe(previewHeading);
    expect(screen.getByRole("heading", { name: "Sẽ thay đổi" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Giữ nguyên" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Tác động và chưa chắc" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận và tạo V2" }));
    expect(screen.getByRole("link", { name: "So sánh V1 và V2" })).toBeTruthy();
  });

  it("routes a foundational request to targeted re-brief without a create action", async () => {
    seed();
    render(<Flow3Provider projectId="demo-townhouse"><ChangeScreen projectId="demo-townhouse" /></Flow3Provider>);
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: /Thêm một phòng ngủ/ }));
    fireEvent.click(screen.getByRole("button", { name: "Xem phạm vi và tác động" }));

    expect(screen.getByText("Không tạo phiên bản và không dùng quota.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Xác nhận và tạo V2" })).toBeNull();
    expect(screen.getByRole("link", { name: "Mở lại Home DNA" })).toBeTruthy();
  });

  it("restores a version by moving only the current pointer", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, { type: "PREVIEW_CHANGE", preview: classifyChange("storage") });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    sessionStorage.setItem(flow3StorageKey("demo-townhouse"), serializeFlow3State(state));

    render(<Flow3Provider projectId="demo-townhouse"><VersionScreen projectId="demo-townhouse" /></Flow3Provider>);

    const v2 = await screen.findByRole("article", { name: /V2/ });
    expect(within(v2).getByText("Current")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục V1" }));
    const v1 = screen.getByRole("article", { name: /V1/ });
    expect(within(v1).getByText("Current")).toBeTruthy();
  });

  it("accepts one AGREE, CONCERN, or QUESTION response tied to a version", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, { type: "PREVIEW_CHANGE", preview: classifyChange("storage") });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    state = flow3Reducer(state, { type: "CREATE_REVIEW_INVITATION", token: reviewToken });
    state = flow3Reducer(state, { type: "SELECT_VERSION", versionId: mockUuid("demo-townhouse:version:1") });
    seed(state);
    render(<Flow3Provider projectId="demo-townhouse"><ReviewerScreen token={reviewToken} invitedVersionId={mockUuid("demo-townhouse:version:2")} /></Flow3Provider>);
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: "Cần hỏi lại" }));
    fireEvent.change(screen.getByLabelText("Ghi chú ngắn"), { target: { value: "Cần kiểm tra mặt bàn." } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi phản hồi" }));

    expect(screen.getByText("Phản hồi QUESTION đã được ghi nhận cho V2.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Gửi phản hồi" })).toBeNull();
  });

  it("shows the submitted response to the owner in the same session", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, { type: "PREVIEW_CHANGE", preview: classifyChange("storage") });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    state = flow3Reducer(state, { type: "CREATE_REVIEW_INVITATION", token: reviewToken });
    state = flow3Reducer(state, { type: "SUBMIT_REVIEW", response: "CONCERN", note: "Cần kiểm tra lối đi." });
    seed(state);

    render(<Flow3Provider projectId="demo-townhouse"><OwnerReviewScreen projectId="demo-townhouse" /></Flow3Provider>);
    await finishHydration();

    expect(screen.getByRole("heading", { name: "CONCERN" })).toBeTruthy();
    expect(screen.getByText("Cần kiểm tra lối đi.")).toBeTruthy();
    expect(screen.getByText(`Gắn với ${mockUuid("demo-townhouse:version:2")}`)).toBeTruthy();
  });
});
