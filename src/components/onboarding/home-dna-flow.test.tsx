import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import type { components } from "@/api/generated/schema";
import { HomeDnaFlow } from "./home-dna-flow";

const PROJECT_PROPS = {
  projectId: "demo-townhouse",
  projectName: "Nhà mẫu",
} as const;
type SaveClient = Pick<
  ReturnType<typeof createApiClient>,
  "saveProjectHomeDnaDraft" | "confirmProjectUnderstanding"
>;
const EMPTY_DISCOVERY: components["schemas"]["HomeDiscoveryDto"] = {
  schemaVersion: 2,
  status: "LAYER_1",
  currentLayer: 1,
  questions: [],
  answers: [],
  synthesis: null,
};

const EMPTY_INTAKE: components["schemas"]["HomeDnaDraftStateDto"] = {
  discovery: EMPTY_DISCOVERY,
  draft: {},
  completion: {
    family: "NOT_STARTED",
    lifestyle: "NOT_STARTED",
    priorities: "NOT_STARTED",
    site: "NOT_STARTED",
    review: "NOT_STARTED",
  },
  resumePosition: {
    stage: "family",
    prioritySubstep: "SELECT",
    siteSubstep: "MODE",
    view: "STAGE",
    followupIndex: 0,
  },
  followups: [],
  confirmedSnapshotId: null,
  optimisticVersion: 0,
  savedAt: "2026-07-21T00:00:00.000Z",
};

describe("HomeDnaFlow family and lifestyle stages", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  it("uses the shared project shell and exposes a calm editable reflection", () => {
    render(<HomeDnaFlow projectId="demo-townhouse" projectName="Nhà mẫu" />);

    expect(
      screen.getByRole("navigation", { name: "Tiến trình Home DNA" }),
    ).toBeTruthy();
    expect(screen.getByText("Nhà mẫu")).toBeTruthy();
    expect(screen.getByText("Đã lưu vào dự án")).toBeTruthy();
    expect(
      screen.getByRole("region", { name: "Home Vision đang hiểu" }),
    ).toBeTruthy();
    expect(
      screen.getByText(/Định hướng để trao đổi — không phải bản vẽ thi công/),
    ).toBeTruthy();
  });

  it("associates missing family guidance with the household field group", () => {
    render(<HomeDnaFlow {...PROJECT_PROPS} />);

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const error = screen.getByRole("alert");
    const householdGroup = screen.getByRole("group", {
      name: "Gia đình có bao nhiêu người sống thường xuyên?",
    });
    expect(error.textContent).toContain("Chọn quy mô gia đình");
    expect(householdGroup.getAttribute("aria-describedby")).toBe(error.id);
  });

  it("keeps the no-special-need choice exclusive and preserves optional roles", () => {
    render(<HomeDnaFlow {...PROJECT_PROPS} />);

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Có người lớn tuổi/ }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Chưa có nhu cầu đặc biệt/ }),
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Vợ/chồng hoặc người đồng hành" }),
    );

    expect(
      (screen.getByRole("checkbox", {
        name: /Có người lớn tuổi/,
      }) as HTMLInputElement).checked,
    ).toBe(false);
    expect(
      (screen.getByRole("checkbox", {
        name: /Chưa có nhu cầu đặc biệt/,
      }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByRole("checkbox", {
        name: "Vợ/chồng hoặc người đồng hành",
      }) as HTMLInputElement).checked,
    ).toBe(true);
  });

  it("moves focus to lifestyle and reflects one to five selected routines", async () => {
    render(<HomeDnaFlow {...PROJECT_PROPS} />);

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const lifestyleHeading = screen.getByRole("heading", { name: "Cách sống" });
    await waitFor(() => expect(document.activeElement).toBe(lifestyleHeading));

    fireEvent.click(screen.getByRole("checkbox", { name: /Nấu ăn thường xuyên/ }));
    expect(screen.getByText("1/5 đã chọn")).toBeTruthy();
    expect(
      screen.getByText(/Home Vision sẽ dùng 1 tình huống sống này/),
    ).toBeTruthy();
  });

  it("hydrates only the server-owned intake for the current project", async () => {
    const savedIntake: components["schemas"]["HomeDnaDraftStateDto"] = {
      discovery: EMPTY_DISCOVERY,
      draft: { householdSize: "three_to_four" },
      completion: {
        family: "COMPLETE",
        lifestyle: "NOT_STARTED",
        priorities: "NOT_STARTED",
        site: "NOT_STARTED",
        review: "NOT_STARTED",
      },
      resumePosition: {
        stage: "lifestyle",
        prioritySubstep: "SELECT",
        siteSubstep: "MODE",
        view: "STAGE",
        followupIndex: 0,
      },
      followups: [],
      confirmedSnapshotId: null,
      optimisticVersion: 1,
      savedAt: "2026-07-21T00:00:00.000Z",
    };
    const { rerender } = render(
      <HomeDnaFlow
        initialIntake={savedIntake}
        projectId="project-a"
        projectName="Dự án A"
      />,
    );
    expect(await screen.findByRole("heading", { name: "Cách sống" })).toBeTruthy();

    rerender(<HomeDnaFlow projectId="project-b" projectName="Dự án B" />);
    expect(await screen.findByRole("heading", { name: "Gia đình" })).toBeTruthy();

    rerender(
      <HomeDnaFlow
        initialIntake={savedIntake}
        projectId="project-a"
        projectName="Dự án A"
      />,
    );
    expect(await screen.findByRole("heading", { name: "Cách sống" })).toBeTruthy();
    expect(sessionStorage.length).toBe(0);
  });

  it("waits for a durable checkpoint before moving forward", async () => {
    let resolveSave:
      | ((value: Awaited<ReturnType<SaveClient["saveProjectHomeDnaDraft"]>>) => void)
      | undefined;
    const client: SaveClient = {
      saveProjectHomeDnaDraft: vi.fn<SaveClient["saveProjectHomeDnaDraft"]>(
        () =>
          new Promise<
            Awaited<ReturnType<SaveClient["saveProjectHomeDnaDraft"]>>
          >((resolve) => {
            resolveSave = resolve;
          }),
      ),
      confirmProjectUnderstanding: vi.fn(),
    };
    render(
      <HomeDnaFlow
        {...PROJECT_PROPS}
        client={client}
        initialIntake={EMPTY_INTAKE}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    expect(await screen.findByText("Đang lưu…")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tiếp tục" })).toHaveProperty(
      "disabled",
      true,
    );
    expect(client.saveProjectHomeDnaDraft).toHaveBeenCalledWith(
      "demo-townhouse",
      expect.objectContaining({
        expectedVersion: 0,
        draft: expect.objectContaining({ householdSize: "three_to_four" }),
        resumePosition: expect.objectContaining({ stage: "lifestyle" }),
      }),
    );

    resolveSave?.({
      ...EMPTY_INTAKE,
      draft: { householdSize: "three_to_four" },
      completion: { ...EMPTY_INTAKE.completion, family: "COMPLETE" },
      resumePosition: { ...EMPTY_INTAKE.resumePosition, stage: "lifestyle" },
      optimisticVersion: 1,
      savedAt: "2026-07-21T01:00:00.000Z",
    });

    expect(
      await screen.findByRole("heading", { name: "Cách sống" }),
    ).toBeTruthy();
    expect(screen.getByText("Đã lưu vào dự án")).toBeTruthy();
  });

  it("keeps edits visible and offers server reload after a stale save", async () => {
    const client: SaveClient = {
      saveProjectHomeDnaDraft: vi.fn().mockRejectedValue(
        new ApiRequestError(409, "Stale project", {
          requestId: "save-conflict",
          code: "PROJECT_VERSION_CONFLICT",
        }),
      ),
      confirmProjectUnderstanding: vi.fn(),
    };
    render(
      <HomeDnaFlow
        {...PROJECT_PROPS}
        client={client}
        initialIntake={EMPTY_INTAKE}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    expect(
      await screen.findByText("Dự án đã thay đổi ở nơi khác — hãy tải lại"),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Gia đình" })).toBeTruthy();
    expect(
      (screen.getByRole("radio", { name: "3–4 người" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Tải lại trạng thái đã lưu" }),
    ).toBeTruthy();
  });
});

describe("HomeDnaFlow priority stage", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  async function reachPriorities() {
    render(<HomeDnaFlow {...PROJECT_PROPS} />);
    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Nấu ăn thường xuyên/ }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    await screen.findByRole("heading", { name: "Điều quan trọng" });
  }

  it("collects three to five candidates before ordered Top 3 classification", async () => {
    await reachPriorities();

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Không gian sinh hoạt chung" }),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Lưu trữ gọn gàng" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Riêng tư khi cần" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Ánh sáng tự nhiên" }));
    expect(screen.getByText("4/5 đã chọn")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Sắp xếp và phân loại" }),
    );
    const classifyHeading = screen.getByRole("heading", {
      name: "Chọn top 3 và mức linh hoạt",
    });
    await waitFor(() => expect(document.activeElement).toBe(classifyHeading));

    fireEvent.click(
      screen.getByRole("button", {
        name: "Chọn Không gian sinh hoạt chung vào Top 3",
      }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Chọn Riêng tư khi cần vào Top 3" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Chọn Ánh sáng tự nhiên vào Top 3" }),
    );
    expect(screen.getByText("Top 1")).toBeTruthy();
    expect(screen.getByText("Top 2")).toBeTruthy();
    expect(screen.getByText("Top 3")).toBeTruthy();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Mức linh hoạt của Không gian sinh hoạt chung",
      }),
      { target: { value: "MUST_KEEP" } },
    );
    for (const priority of [
      "Lưu trữ gọn gàng",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.change(
        screen.getByRole("combobox", { name: `Mức linh hoạt của ${priority}` }),
        { target: { value: priority === "Ánh sáng tự nhiên" ? "UNKNOWN" : "FLEXIBLE" } },
      );
    }

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    expect(
      screen.getByRole("heading", { name: "Khu đất và phạm vi" }),
    ).toBeTruthy();
  });

  it("keeps classification guidance tied to its field group", async () => {
    await reachPriorities();
    for (const priority of [
      "Không gian sinh hoạt chung",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.click(screen.getByRole("checkbox", { name: priority }));
    }
    fireEvent.click(
      screen.getByRole("button", { name: "Sắp xếp và phân loại" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));

    const error = screen.getByRole("alert");
    expect(error.textContent).toContain("Chọn đúng ba ưu tiên chính");
    expect(
      screen
        .getByRole("group", { name: "Top 3 và mức linh hoạt" })
        .getAttribute("aria-describedby"),
    ).toBe(error.id);
  });
});

describe("HomeDnaFlow site stage", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  async function reachSite() {
    render(<HomeDnaFlow {...PROJECT_PROPS} />);
    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Nấu ăn thường xuyên/ }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    for (const priority of [
      "Không gian sinh hoạt chung",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.click(screen.getByRole("checkbox", { name: priority }));
    }
    fireEvent.click(
      screen.getByRole("button", { name: "Sắp xếp và phân loại" }),
    );
    for (const priority of [
      "Không gian sinh hoạt chung",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.click(
        screen.getByRole("button", { name: `Chọn ${priority} vào Top 3` }),
      );
      fireEvent.change(
        screen.getByRole("combobox", { name: `Mức linh hoạt của ${priority}` }),
        { target: { value: "FLEXIBLE" } },
      );
    }
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    await screen.findByRole("heading", { name: "Khu đất và phạm vi" });
  }

  it("collects dimensions only when a known-site household says they know them", async () => {
    await reachSite();
    fireEvent.click(screen.getByRole("radio", { name: "Đã có đất" }));
    fireEvent.click(screen.getByRole("button", { name: "Mô tả phạm vi" }));

    expect(
      screen.getByRole("heading", { name: "Thông tin khu đất" }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("radio", { name: "Tôi đã có kích thước cơ bản" }),
    );
    fireEvent.change(screen.getByRole("spinbutton", { name: "Chiều rộng gần đúng" }), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByRole("spinbutton", { name: "Chiều dài gần đúng" }), {
      target: { value: "20" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "3 tầng" }));
    fireEvent.click(
      screen.getByRole("radio", { name: "Chưa xác định ngân sách" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }));

    expect(
      screen.getByRole("heading", { name: "Home Vision đang hiểu gì?" }),
    ).toBeTruthy();
  });

  it("asks only for a broad area when the household does not have land", async () => {
    await reachSite();
    fireEvent.click(screen.getByRole("radio", { name: "Chưa có đất" }));
    fireEvent.click(screen.getByRole("button", { name: "Mô tả phạm vi" }));

    expect(
      screen.getByRole("heading", { name: "Phạm vi tìm kiếm" }),
    ).toBeTruthy();
    expect(screen.queryByRole("spinbutton", { name: /Chiều rộng/ })).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "Thành phố hoặc khu vực" }), {
      target: { value: "Đà Nẵng" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Chưa quyết định số tầng" }));
    fireEvent.click(
      screen.getByRole("radio", { name: "Chưa xác định ngân sách" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }));

    expect(
      screen.getByRole("heading", { name: "Home Vision đang hiểu gì?" }),
    ).toBeTruthy();
  });

  it("ties missing broad-area guidance to the area field", async () => {
    await reachSite();
    fireEvent.click(screen.getByRole("radio", { name: "Chưa có đất" }));
    fireEvent.click(screen.getByRole("button", { name: "Mô tả phạm vi" }));
    fireEvent.click(screen.getByRole("radio", { name: "Chưa quyết định số tầng" }));
    fireEvent.click(
      screen.getByRole("radio", { name: "Chưa xác định ngân sách" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }));

    const error = screen.getByRole("alert");
    expect(error.textContent).toContain("Chọn khu vực ở mức rộng");
    expect(
      screen
        .getByRole("group", { name: "Khu vực ở mức rộng" })
        .getAttribute("aria-describedby"),
    ).toBe(error.id);
  });
});

describe("HomeDnaFlow review and conditional handoff", () => {
  afterEach(cleanup);

  beforeEach(() => {
    sessionStorage.clear();
  });

  async function reachReviewWithUnknowns() {
    render(<HomeDnaFlow projectId="demo-townhouse" projectName="Nhà mẫu" />);
    fireEvent.click(screen.getByRole("radio", { name: "3–4 người" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Nấu ăn thường xuyên/ }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    for (const priority of [
      "Không gian sinh hoạt chung",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.click(screen.getByRole("checkbox", { name: priority }));
    }
    fireEvent.click(
      screen.getByRole("button", { name: "Sắp xếp và phân loại" }),
    );
    for (const priority of [
      "Không gian sinh hoạt chung",
      "Riêng tư khi cần",
      "Ánh sáng tự nhiên",
    ]) {
      fireEvent.click(
        screen.getByRole("button", { name: `Chọn ${priority} vào Top 3` }),
      );
      fireEvent.change(
        screen.getByRole("combobox", { name: `Mức linh hoạt của ${priority}` }),
        { target: { value: "FLEXIBLE" } },
      );
    }
    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục" }));
    fireEvent.click(screen.getByRole("radio", { name: "Đã có đất" }));
    fireEvent.click(screen.getByRole("button", { name: "Mô tả phạm vi" }));
    fireEvent.click(screen.getByRole("radio", { name: "Tôi chưa biết kích thước" }));
    fireEvent.click(screen.getByRole("radio", { name: "Chưa quyết định số tầng" }));
    fireEvent.click(
      screen.getByRole("radio", { name: "Chưa xác định ngân sách" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra lại" }));
    await screen.findByRole("heading", { name: "Home Vision đang hiểu gì?" });
  }

  it("renders four independently editable groups and preserves other answers", async () => {
    await reachReviewWithUnknowns();

    for (const group of [
      "Điều đã biết",
      "Điều phải giữ",
      "Điều đang ưu tiên",
      "Điều chưa rõ",
    ]) {
      expect(screen.getByRole("heading", { name: group })).toBeTruthy();
    }
    expect(screen.getByText("Kích thước khu đất chưa được cung cấp")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Sửa Ánh sáng tự nhiên" }));
    expect(
      screen.getByRole("heading", { name: "Chọn top 3 và mức linh hoạt" }),
    ).toBeTruthy();
    expect(screen.getByText("Top 1")).toBeTruthy();
    expect(screen.getByText("Top 2")).toBeTruthy();
    expect(screen.getByText("Top 3")).toBeTruthy();
  });

  it("asks at most three reasoned follow-ups before the Flow 3 handoff", async () => {
    const answers: components["schemas"]["HomeDnaDraftDto"] = {
      householdSize: "three_to_four",
      routines: ["cook"],
      priorities: ["shared_space", "privacy", "daylight"],
      topPriorities: ["shared_space", "privacy", "daylight"],
      priorityStatus: {
        shared_space: "FLEXIBLE",
        privacy: "FLEXIBLE",
        daylight: "FLEXIBLE",
      },
      siteMode: "known",
      siteDimensions: "unknown",
      floors: "unknown",
      budgetBand: "unknown",
    };
    const reviewIntake: components["schemas"]["HomeDnaDraftStateDto"] = {
      discovery: EMPTY_DISCOVERY,
      draft: answers,
      completion: {
        family: "COMPLETE",
        lifestyle: "COMPLETE",
        priorities: "COMPLETE",
        site: "COMPLETE",
        review: "IN_PROGRESS",
      },
      resumePosition: {
        stage: "review",
        prioritySubstep: "CLASSIFY",
        siteSubstep: "DETAILS",
        view: "STAGE",
        followupIndex: 0,
      },
      followups: [],
      confirmedSnapshotId: null,
      optimisticVersion: 1,
      savedAt: "2026-07-21T01:00:00.000Z",
    };
    const snapshot: components["schemas"]["ConfirmedUnderstandingDto"] = {
      snapshotId: "20000000-0000-4000-8000-000000000001",
      schemaVersion: 1,
      answers: {
        householdSize: "three_to_four",
        spaceNeeds: [],
        decisionMakers: [],
        routines: ["cook"],
        priorities: ["shared_space", "privacy", "daylight"],
        topPriorities: ["shared_space", "privacy", "daylight"],
        priorityStatus: {
          shared_space: "FLEXIBLE",
          privacy: "FLEXIBLE",
          daylight: "FLEXIBLE",
        },
        siteMode: "known",
        siteDimensions: "unknown",
        siteWidthM: null,
        siteDepthM: null,
        floors: "unknown",
        budgetBand: "unknown",
      },
      projectStage: "UNDERSTANDING_REVIEW",
      optimisticVersion: 2,
      confirmedAt: "2026-07-21T02:00:00.000Z",
    };
    const client: SaveClient = {
      saveProjectHomeDnaDraft: vi.fn(),
      confirmProjectUnderstanding: vi.fn().mockResolvedValue(snapshot),
    };
    render(
      <HomeDnaFlow
        {...PROJECT_PROPS}
        client={client}
        initialIntake={reviewIntake}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "Đúng, xác nhận thông tin này",
      }),
    );

    expect(await screen.findByText("Câu hỏi bổ sung · 1/3")).toBeTruthy();
    expect(client.confirmProjectUnderstanding).toHaveBeenCalledWith(
      "demo-townhouse",
      { expectedVersion: 1 },
    );
    expect(screen.getByText(/^Vì sao hỏi:/)).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("heading", {
          name: "Bạn muốn tiếp tục khi chưa có kích thước khu đất?",
        }),
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Câu tiếp theo" }));
    expect(screen.getByText("Câu hỏi bổ sung · 2/3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Câu tiếp theo" }));
    expect(screen.getByText("Câu hỏi bổ sung · 3/3")).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Hoàn tất kiểm tra" }),
    );

    const confirmedHeading = screen.getByRole("heading", {
      name: "Home DNA đã được xác nhận",
    });
    await waitFor(() => expect(document.activeElement).toBe(confirmedHeading));
    fireEvent.click(
      screen.getByRole("button", { name: "Xem bước tiếp theo" }),
    );

    const handoffHeading = screen.getByRole("heading", {
      name: "Thông tin đã sẵn sàng cho Phase 4",
    });
    await waitFor(() => expect(document.activeElement).toBe(handoffHeading));
    expect(
      screen.getByRole("link", { name: "Bắt đầu phân tích" }).getAttribute("href"),
    ).toBe("/projects/demo-townhouse/analysis");
  });
});
