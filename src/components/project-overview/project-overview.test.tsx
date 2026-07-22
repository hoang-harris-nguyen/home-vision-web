import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError, createApiClient } from "@/api/client/api-client";
import { ProjectOverview } from "./project-overview";

type ProjectClient = Pick<ReturnType<typeof createApiClient>, "getProject">;
type ProjectReadModel = Awaited<ReturnType<ProjectClient["getProject"]>>;

function projectResponse(): ProjectReadModel {
  return {
    project: {
      id: "00000000-0000-4000-8000-000000000010",
      name: "Nhà của An",
      homeType: "townhouse",
      stage: "HOME_DNA_DRAFT",
      optimisticVersion: 0,
      currentProjectVersionId: null,
      createdAt: "2026-07-20T00:00:00.000Z",
      updatedAt: "2026-07-21T00:00:00.000Z",
    },
    permissions: { canEdit: true, canGenerate: false, canInvite: false },
    intake: {
      draft: {},
      completion: {
        family: "IN_PROGRESS",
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
    },
    confirmedUnderstanding: null,
    activeJob: null,
    result: null,
    activeChangeProposal: null,
    pausedResumeTarget: null,
    versions: [],
    entitlement: { successfulChangesRemaining: null },
    privateReview: null,
  } as ProjectReadModel;
}

function rejectingClient(status: number): ProjectClient {
  return {
    getProject: vi.fn().mockRejectedValue(
      new ApiRequestError(status, "Safe error", {
        requestId: "overview-request",
      }),
    ),
  };
}

describe("ProjectOverview", () => {
  afterEach(cleanup);

  it("shows canonical progress and exactly one safe next action", async () => {
    const client: ProjectClient = {
      getProject: vi.fn().mockResolvedValue(projectResponse()),
    };

    render(
      <ProjectOverview
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(
      await screen.findByRole("heading", { name: "Nhà của An" }),
    ).toBeTruthy();
    expect(screen.getByText("Đang làm Home DNA")).toBeTruthy();
    expect(screen.getByText("0/5 phần đã hoàn thành · 1 đang làm")).toBeTruthy();
    expect(screen.getByText("Chưa có phiên bản")).toBeTruthy();
    expect(screen.getByText("Chưa mở review")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Tiếp tục Home DNA" }).getAttribute("href"),
    ).toBe("/projects/00000000-0000-4000-8000-000000000010/home-dna");
    expect(screen.getAllByText("Chưa đến bước này").length).toBeGreaterThan(0);
  });

  it("shows each persisted Home DNA step instead of treating every started step as complete", async () => {
    const filled = projectResponse();
    filled.intake.completion = {
      family: "COMPLETE",
      lifestyle: "COMPLETE",
      priorities: "COMPLETE",
      site: "COMPLETE",
      review: "IN_PROGRESS",
    };
    filled.intake.resumePosition.stage = "review";
    const client: ProjectClient = {
      getProject: vi.fn().mockResolvedValue(filled),
    };

    render(
      <ProjectOverview
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(await screen.findByText("4/5 phần đã hoàn thành · 1 đang làm")).toBeTruthy();
    const progress = screen.getByRole("list", { name: "Tiến trình Home DNA" });
    expect(within(progress).getByText("Gia đình").closest("li")?.dataset.status).toBe(
      "complete",
    );
    expect(within(progress).getByText("Lối sống").closest("li")?.dataset.status).toBe(
      "complete",
    );
    expect(within(progress).getByText("Ưu tiên").closest("li")?.dataset.status).toBe(
      "complete",
    );
    expect(within(progress).getByText("Khu đất").closest("li")?.dataset.status).toBe(
      "complete",
    );
    expect(within(progress).getByText("Rà soát").closest("li")?.dataset.status).toBe(
      "in-progress",
    );
    expect(within(progress).getByText("Rà soát").closest("li")?.ariaCurrent).toBe(
      "step",
    );
  });

  it("fails closed for an expired session", async () => {
    render(<ProjectOverview client={rejectingClient(401)} projectId="project-id" />);

    expect(
      await screen.findByRole("heading", { name: "Cần đăng nhập để mở dự án" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Đăng nhập" }).getAttribute("href")).toBe(
      "/login",
    );
  });

  it("should reopen the confirmed Home DNA without exposing Phase 4 navigation", async () => {
    const confirmed = projectResponse();
    confirmed.project.stage = "UNDERSTANDING_REVIEW";
    confirmed.project.optimisticVersion = 2;
    confirmed.intake.completion = {
      family: "COMPLETE",
      lifestyle: "COMPLETE",
      priorities: "COMPLETE",
      site: "COMPLETE",
      review: "COMPLETE",
    };
    confirmed.intake.optimisticVersion = 2;
    const client: ProjectClient = {
      getProject: vi.fn().mockResolvedValue(confirmed),
    };

    render(
      <ProjectOverview
        client={client}
        projectId="00000000-0000-4000-8000-000000000010"
      />,
    );

    expect(
      await screen.findByRole("link", { name: "Xem Home DNA đã xác nhận" }),
    ).toHaveProperty(
      "pathname",
      "/projects/00000000-0000-4000-8000-000000000010/home-dna",
    );
    expect(screen.getByText("5/5 phần đã hoàn thành")).toBeTruthy();
    expect(screen.queryByRole("link", { name: /phân tích/i })).toBeNull();
  });

  it("uses the same safe state for missing and cross-owner projects", async () => {
    render(<ProjectOverview client={rejectingClient(404)} projectId="hidden-id" />);

    expect(
      await screen.findByRole("heading", { name: "Không tìm thấy dự án" }),
    ).toBeTruthy();
    expect(screen.queryByText("Nhà của An")).toBeNull();
  });

  it("summarizes a running analysis and links to its canonical route", async () => {
    const running = projectResponse();
    running.project.stage = "ANALYSIS_RUNNING";
    running.activeJob = {
      id: "30000000-0000-4000-8000-000000000001",
      type: "ANALYSIS",
      status: "RUNNING",
      step: "CHECKING_CONFLICTS",
      projectId: running.project.id,
      projectVersionId: null,
      resultResourceId: null,
      failure: null,
      attempt: 1,
      maxAttempts: 3,
      createdAt: "2026-07-22T01:00:00.000Z",
      updatedAt: "2026-07-22T01:01:00.000Z",
      completedAt: null,
    };
    const client: ProjectClient = { getProject: vi.fn().mockResolvedValue(running) };

    render(<ProjectOverview client={client} projectId={running.project.id} />);

    expect(await screen.findByText("Đang xử lý")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Mở tiến trình phân tích" }).getAttribute("href"),
    ).toBe(`/projects/${running.project.id}/analysis`);
  });

  it("shows the canonical result summary and route when analysis succeeds", async () => {
    const ready = projectResponse();
    ready.project.stage = "LIGHT_RESULT_READY";
    ready.project.currentProjectVersionId = "40000000-0000-4000-8000-000000000001";
    ready.result = {
      id: "50000000-0000-4000-8000-000000000001",
      projectVersionId: ready.project.currentProjectVersionId,
      conceptSummary: "Không gian chung liền mạch, vùng riêng tư có lớp đệm.",
    } as ProjectReadModel["result"];
    const client: ProjectClient = { getProject: vi.fn().mockResolvedValue(ready) };

    render(<ProjectOverview client={client} projectId={ready.project.id} />);

    expect(await screen.findByText("Đã hoàn tất")).toBeTruthy();
    expect(screen.getByText(ready.result!.conceptSummary)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Xem kết quả" }).getAttribute("href")).toBe(
      `/projects/${ready.project.id}/results`,
    );
  });

  it("retries unexpected failures without replacing the project identity", async () => {
    const client: ProjectClient = {
      getProject: vi
        .fn()
        .mockRejectedValueOnce(new TypeError("Network unavailable"))
        .mockResolvedValueOnce(projectResponse()),
    };
    render(<ProjectOverview client={client} projectId="project-id" />);
    const retry = await screen.findByRole("button", { name: "Thử lại" });

    fireEvent.click(retry);

    expect(
      await screen.findByRole("heading", { name: "Nhà của An" }),
    ).toBeTruthy();
  });
});
