import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockUuid } from "@/api/mock-contract";
import type { ApiClient } from "@/api/client/api-client";
import { ChangeScreen } from "./change-screen";
import { Flow3Provider } from "./flow3-provider";
import {
  createInitialFlow3State,
  flow3Reducer,
  classifyChange,
} from "./result-flow-model";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import {
  OwnerReviewScreen,
  ReviewerScreen,
  VersionScreen,
} from "./version-review-screen";

function overallConfirmed() {
  let state = createInitialFlow3State("demo-townhouse");
  state = flow3Reducer(state, { type: "START_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  state = flow3Reducer(state, { type: "ADVANCE_ANALYSIS" });
  return flow3Reducer(state, { type: "SET_OVERALL", value: "CONFIRMED" });
}

function seed(state = overallConfirmed()) {
  sessionStorage.setItem(
    flow3StorageKey("demo-townhouse"),
    serializeFlow3State(state),
  );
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
    render(
      <Flow3Provider projectId="demo-townhouse">
        <ChangeScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: /Tăng lưu trữ ở bếp/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "Xem phạm vi và tác động" }),
    );

    const previewHeading = screen.getByRole("heading", {
      name: "Tăng lưu trữ ở bếp",
    });
    expect(document.activeElement).toBe(previewHeading);
    expect(screen.getByRole("heading", { name: "Sẽ thay đổi" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Giữ nguyên" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Tác động và chưa chắc" }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận và tạo phiên bản mới",
      }),
    );
    expect(
      screen.getByRole("link", {
        name: "Xem và so sánh các phiên bản",
      }),
    ).toBeTruthy();
  });

  it("routes a foundational request to targeted re-brief without a create action", async () => {
    seed();
    render(
      <Flow3Provider projectId="demo-townhouse">
        <ChangeScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: /Thêm một phòng ngủ/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "Xem phạm vi và tác động" }),
    );

    expect(
      screen.getByText("Không tạo phiên bản và không dùng quota."),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Xác nhận và tạo V2" }),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Mở lại Home DNA" })).toBeTruthy();
  });

  it("creates, confirms and completes a canonical change through the remote UI", async () => {
    const initialState = overallConfirmed();
    const proposal = classifyChange(
      "storage",
      "",
      "demo-townhouse",
      initialState.currentProjectVersionId,
    );
    const pendingJob = {
      id: "30000000-0000-4000-8000-000000000001",
      type: "CHANGE_GENERATION" as const,
      status: "PENDING" as const,
      step: "QUEUED" as const,
      projectId: "demo-townhouse",
      projectVersionId: null,
      resultResourceId: null,
      failure: null,
      attempt: 0,
      maxAttempts: 3,
      createdAt: "2026-07-26T04:00:00.000Z",
      updatedAt: "2026-07-26T04:00:00.000Z",
      completedAt: null,
    };
    const succeededJob = {
      ...pendingJob,
      status: "SUCCEEDED" as const,
      step: "COMPLETED" as const,
      projectVersionId: "40000000-0000-4000-8000-000000000002",
      resultResourceId: "50000000-0000-4000-8000-000000000002",
      attempt: 1,
      completedAt: "2026-07-26T04:00:02.000Z",
    };
    const remoteProject = (
      activeChangeProposal: typeof proposal | null,
      activeJob: typeof pendingJob | typeof succeededJob | null,
      stage: "OVERALL_CONFIRMED" | "VERSION_READY",
      optimisticVersion: number,
    ) => ({
      project: {
        id: "demo-townhouse",
        name: "Nhà gia đình An",
        homeType: "townhouse" as const,
        stage,
        optimisticVersion,
        currentProjectVersionId:
          stage === "VERSION_READY"
            ? succeededJob.projectVersionId
            : initialState.currentProjectVersionId,
        createdAt: "2026-07-22T00:00:00.000Z",
        updatedAt: "2026-07-26T04:00:00.000Z",
      },
      permissions: { canEdit: true, canGenerate: true, canInvite: false },
      intake: {} as never,
      confirmedUnderstanding: null,
      activeJob,
      result: initialState.result,
      activeChangeProposal,
      pausedResumeTarget: null,
      versions: [],
      entitlement: { successfulChangesRemaining: 1 },
      privateReview: null,
    });
    const apiClient = {
      getProject: vi
        .fn()
        .mockResolvedValueOnce(
          remoteProject(null, null, "OVERALL_CONFIRMED", 9),
        )
        .mockResolvedValueOnce(
          remoteProject(proposal, null, "OVERALL_CONFIRMED", 10),
        )
        .mockResolvedValueOnce(
          remoteProject(null, succeededJob, "VERSION_READY", 11),
        ),
      getCsrfToken: vi.fn().mockReturnValue("csrf"),
      getSession: vi.fn(),
      createProjectChangeProposal: vi.fn().mockResolvedValue(proposal),
      confirmProjectChange: vi.fn().mockResolvedValue(pendingJob),
      getJob: vi.fn().mockResolvedValue(succeededJob),
    } as unknown as ApiClient;

    render(
      <Flow3Provider
        projectId="demo-townhouse"
        remote
        apiClient={apiClient}
        pollIntervalMs={1}
      >
        <ChangeScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );

    await screen.findByRole("heading", {
      name: "Bạn muốn kiểm tra điều gì mà không làm mất quyết định trước?",
    });
    fireEvent.click(screen.getByRole("radio", { name: /Tăng lưu trữ ở bếp/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "Xem phạm vi và tác động" }),
    );

    await screen.findByRole("heading", { name: "Tăng lưu trữ ở bếp" });
    expect(apiClient.createProjectChangeProposal).toHaveBeenCalledWith(
      "demo-townhouse",
      { expectedVersion: 9, request: "Tăng lưu trữ ở bếp" },
    );
    expect(screen.queryByText("SMALL")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Xác nhận và tạo phiên bản mới",
      }),
    );

    expect(
      (
        await screen.findByRole("status", {
          name: "Tiến độ tạo phiên bản",
        })
      ).textContent,
    ).toContain("Đang tạo phiên bản mới");
    expect(
      (
        await screen.findByRole("link", {
          name: "Xem và so sánh các phiên bản",
        })
      ).getAttribute("href"),
    ).toBe("/projects/demo-townhouse/versions");
  });

  it("restores an older API version as a new immutable version", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, {
      type: "PREVIEW_CHANGE",
      preview: classifyChange("storage"),
    });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    const [v1, v2] = state.versions;
    const restored = {
      ...v1,
      id: mockUuid("demo-townhouse:version:3"),
      versionNumber: 3,
      label: "Khôi phục V1",
      isCurrent: true,
      restoredFromProjectVersionId: v1.id,
    };
    const listProjectVersions = vi
      .fn()
      .mockResolvedValueOnce({
        data: [
          { ...v2, isCurrent: true },
          { ...v1, isCurrent: false },
        ],
        pageInfo: { itemCount: 2, hasNextPage: false, nextCursor: null },
      })
      .mockResolvedValueOnce({
        data: [
          restored,
          { ...v2, isCurrent: false },
          { ...v1, isCurrent: false },
        ],
        pageInfo: { itemCount: 3, hasNextPage: false, nextCursor: null },
      });
    const restoreProjectVersion = vi.fn().mockResolvedValue({});
    const apiClient = {
      getProject: vi.fn().mockResolvedValue({
        project: { optimisticVersion: 13 },
      }),
      listProjectVersions,
      getCsrfToken: vi.fn().mockReturnValue("csrf"),
      restoreProjectVersion,
    } as unknown as ApiClient;

    render(
      <Flow3Provider projectId="demo-townhouse">
        <VersionScreen projectId="demo-townhouse" apiClient={apiClient} />
      </Flow3Provider>,
    );

    const currentV2 = await screen.findByRole("article", { name: /V2/ });
    expect(within(currentV2).getByText("Đang sử dụng")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục V1" }));
    expect(
      screen.getByText(/Lịch sử hiện tại vẫn được giữ nguyên/),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận khôi phục" }));

    await waitFor(() =>
      expect(restoreProjectVersion).toHaveBeenCalledWith(
        "demo-townhouse",
        v1.id,
        { expectedVersion: 13 },
        expect.objectContaining({
          idempotencyKey: expect.any(String),
        }),
      ),
    );
    const currentV3 = await screen.findByRole("article", {
      name: "Khôi phục V1",
    });
    expect(within(currentV3).getByText("Đang sử dụng")).toBeTruthy();
    expect(
      screen.getByRole("status", { name: "Kết quả khôi phục" }).textContent,
    ).toContain("Đã khôi phục thành một phiên bản mới");
  });

  it("accepts one AGREE, CONCERN, or QUESTION response tied to a version", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, {
      type: "PREVIEW_CHANGE",
      preview: classifyChange("storage"),
    });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    state = flow3Reducer(state, {
      type: "CREATE_REVIEW_INVITATION",
      token: reviewToken,
    });
    state = flow3Reducer(state, {
      type: "SELECT_VERSION",
      versionId: mockUuid("demo-townhouse:version:1"),
    });
    seed(state);
    render(
      <Flow3Provider projectId="demo-townhouse">
        <ReviewerScreen
          token={reviewToken}
          invitedVersionId={mockUuid("demo-townhouse:version:2")}
        />
      </Flow3Provider>,
    );
    await finishHydration();

    fireEvent.click(screen.getByRole("radio", { name: "Cần hỏi lại" }));
    fireEvent.change(screen.getByLabelText("Ghi chú ngắn"), {
      target: { value: "Cần kiểm tra mặt bàn." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Gửi phản hồi" }));

    expect(
      screen.getByText("Phản hồi QUESTION đã được ghi nhận cho V2."),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Gửi phản hồi" })).toBeNull();
  });

  it("shows the submitted response to the owner in the same session", async () => {
    let state = overallConfirmed();
    state = flow3Reducer(state, {
      type: "PREVIEW_CHANGE",
      preview: classifyChange("storage"),
    });
    state = flow3Reducer(state, { type: "CREATE_VERSION" });
    state = flow3Reducer(state, {
      type: "CREATE_REVIEW_INVITATION",
      token: reviewToken,
    });
    state = flow3Reducer(state, {
      type: "SUBMIT_REVIEW",
      response: "CONCERN",
      note: "Cần kiểm tra lối đi.",
    });
    seed(state);

    render(
      <Flow3Provider projectId="demo-townhouse">
        <OwnerReviewScreen projectId="demo-townhouse" />
      </Flow3Provider>,
    );
    await finishHydration();

    expect(screen.getByRole("heading", { name: "CONCERN" })).toBeTruthy();
    expect(screen.getByText("Cần kiểm tra lối đi.")).toBeTruthy();
    expect(
      screen.getByText(`Gắn với ${mockUuid("demo-townhouse:version:2")}`),
    ).toBeTruthy();
  });
});
