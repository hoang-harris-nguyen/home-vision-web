import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError, type ApiClient } from "@/api/client/api-client";
import { Flow3Provider, useFlow3 } from "./flow3-provider";
import { flow3StorageKey, serializeFlow3State } from "./synthetic-flow-storage";
import { createInitialFlow3State, flow3Reducer } from "./result-flow-model";
import { createSyntheticResultFixture } from "./synthetic-result-fixture";

const PROJECT_ID = "00000000-0000-4000-8000-000000000010";
const SNAPSHOT_ID = "20000000-0000-4000-8000-000000000001";
const JOB_ID = "30000000-0000-4000-8000-000000000001";

function job(status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED") {
  return {
    id: JOB_ID,
    type: "ANALYSIS" as const,
    status,
    step:
      status === "SUCCEEDED"
        ? ("COMPLETED" as const)
        : ("SYNTHESIZING_HOME_DNA" as const),
    projectId: PROJECT_ID,
    projectVersionId:
      status === "SUCCEEDED" ? "40000000-0000-4000-8000-000000000001" : null,
    resultResourceId:
      status === "SUCCEEDED" ? "50000000-0000-4000-8000-000000000001" : null,
    failure:
      status === "FAILED"
        ? {
            code: "ANALYSIS_FAILED_RETRYABLE" as const,
            message: "Có lỗi tạm thời.",
            isRetryable: true,
          }
        : null,
    attempt: status === "PENDING" ? 0 : 1,
    maxAttempts: 3,
    createdAt: "2026-07-22T01:00:00.000Z",
    updatedAt: "2026-07-22T01:00:01.000Z",
    completedAt: ["SUCCEEDED", "FAILED"].includes(status)
      ? "2026-07-22T01:00:02.000Z"
      : null,
  };
}

function project(
  activeJob = null as ReturnType<typeof job> | null,
  ready = false,
) {
  return {
    project: {
      id: PROJECT_ID,
      name: "Nhà gia đình An",
      homeType: "townhouse" as const,
      stage: ready
        ? ("LIGHT_RESULT_READY" as const)
        : activeJob?.status === "RUNNING"
          ? ("ANALYSIS_RUNNING" as const)
          : ("ANALYSIS_PENDING" as const),
      optimisticVersion: 2,
      currentProjectVersionId: ready
        ? "40000000-0000-4000-8000-000000000001"
        : null,
      createdAt: "2026-07-22T00:00:00.000Z",
      updatedAt: "2026-07-22T01:00:00.000Z",
    },
    permissions: { canEdit: true, canGenerate: true, canInvite: false },
    intake: {} as never,
    confirmedUnderstanding: { snapshotId: SNAPSHOT_ID } as never,
    activeJob,
    result: ready ? createSyntheticResultFixture(PROJECT_ID) : null,
    activeChangeProposal: null,
    pausedResumeTarget: null,
    versions: [],
    entitlement: { successfulChangesRemaining: null },
    privateReview: null,
  };
}

const changeProposal = {
  id: "60000000-0000-4000-8000-000000000001",
  projectId: PROJECT_ID,
  baseProjectVersionId: "40000000-0000-4000-8000-000000000001",
  scope: "SMALL" as const,
  reasonCode: "BOUNDED_PREFERENCE_ADJUSTMENT" as const,
  changed: ["Tăng lưu trữ ở bếp"],
  retained: ["Không gian chung yên tĩnh"],
  impacts: ["Cân bằng diện tích lưu trữ và thao tác"],
  uncertainties: [],
  quotaEffect: "CONSUME_ON_SUCCESS" as const,
  canConfirm: true,
  rebriefGroups: [],
  previewVersion: "preview-version-1",
  createdAt: "2026-07-26T04:00:00.000Z",
};

function changeJob(status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED") {
  return {
    ...job(status),
    type: "CHANGE_GENERATION" as const,
    step:
      status === "PENDING"
        ? ("QUEUED" as const)
        : status === "RUNNING"
          ? ("GENERATING_VERSION" as const)
          : ("COMPLETED" as const),
  };
}

function changeProject(
  activeChangeProposal: typeof changeProposal | null,
  activeJob: ReturnType<typeof changeJob> | null = null,
  stage:
    | "OVERALL_CONFIRMED"
    | "LIGHT_RESULT_READY"
    | "VERSION_GENERATING"
    | "VERSION_READY" = "OVERALL_CONFIRMED",
) {
  const value = project(activeJob as ReturnType<typeof job> | null, true);
  value.project.optimisticVersion =
    stage === "VERSION_READY" ? 11 : activeChangeProposal ? 10 : 9;
  (value.project as { stage: string }).stage = stage;
  value.activeChangeProposal = activeChangeProposal as never;
  return value;
}

function Probe() {
  const {
    state,
    analysisError,
    decisionError,
    startAnalysis,
    refreshAnalysis,
    recordAha,
    confirmOverall,
    previewChange,
    confirmChange,
  } = useFlow3();
  return (
    <div>
      <p>{state.projectName}</p>
      <p>{state.analysis.status}</p>
      <p>{state.stage}</p>
      <p>{state.aha ?? "NO_AHA"}</p>
      <p>{state.overall ?? "NO_OVERALL"}</p>
      <p>{analysisError?.retryable ? "RETRYABLE" : "NO_ERROR"}</p>
      <p>{decisionError ? "DECISION_ERROR" : "NO_DECISION_ERROR"}</p>
      <p>{state.changePreview?.scope ?? "NO_CHANGE_PREVIEW"}</p>
      <button onClick={() => void startAnalysis()}>start</button>
      <button onClick={() => void refreshAnalysis()}>refresh</button>
      <button onClick={() => void recordAha("YES_NEW_DECISION")}>
        feedback
      </button>
      <button onClick={() => void confirmOverall("CONFIRMED")}>confirm</button>
      <button onClick={() => void previewChange("Tăng lưu trữ ở bếp")}>
        preview change
      </button>
      <button onClick={() => void confirmChange()}>confirm change</button>
    </div>
  );
}

describe("Flow3Provider", () => {
  afterEach(cleanup);
  beforeEach(() => sessionStorage.clear());

  it("hydrates a project-scoped analysis job without starting another one", async () => {
    const running = flow3Reducer(createInitialFlow3State("demo-townhouse"), {
      type: "START_ANALYSIS",
    });
    sessionStorage.setItem(
      flow3StorageKey("demo-townhouse"),
      serializeFlow3State(running),
    );

    render(
      <Flow3Provider projectId="demo-townhouse">
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("RUNNING")).toBeTruthy();
  });

  it("loads the canonical project and starts analysis with its confirmed snapshot", async () => {
    const apiClient = {
      getProject: vi.fn().mockResolvedValue(project()),
      getCsrfToken: vi.fn().mockReturnValue(undefined),
      getSession: vi.fn().mockResolvedValue({ csrfToken: "csrf-token" }),
      startProjectAnalysis: vi.fn().mockResolvedValue(job("PENDING")),
      getJob: vi.fn(),
    } as unknown as ApiClient;

    render(
      <Flow3Provider
        projectId={PROJECT_ID}
        remote
        apiClient={apiClient}
        pollIntervalMs={60_000}
      >
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("Nhà gia đình An")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "start" }));

    await waitFor(() =>
      expect(apiClient.startProjectAnalysis).toHaveBeenCalledTimes(1),
    );
    expect(apiClient.getSession).toHaveBeenCalledTimes(1);
    expect(apiClient.startProjectAnalysis).toHaveBeenCalledWith(
      PROJECT_ID,
      { expectedVersion: 2, confirmedSnapshotId: SNAPSHOT_ID },
      expect.objectContaining({
        idempotencyKey: expect.stringContaining(`analysis-${PROJECT_ID}-2-`),
      }),
    );
  });

  it("refreshes a running job and replaces the synthetic result with the canonical result", async () => {
    const apiClient = {
      getProject: vi
        .fn()
        .mockResolvedValueOnce(project(job("RUNNING")))
        .mockResolvedValueOnce(project(null, true)),
      getCsrfToken: vi.fn().mockReturnValue("csrf-token"),
      getSession: vi.fn(),
      startProjectAnalysis: vi.fn(),
      getJob: vi.fn().mockResolvedValue(job("SUCCEEDED")),
    } as unknown as ApiClient;

    render(
      <Flow3Provider
        projectId={PROJECT_ID}
        remote
        apiClient={apiClient}
        pollIntervalMs={60_000}
      >
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("RUNNING")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "refresh" }));

    expect(await screen.findByText("SUCCEEDED")).toBeTruthy();
    expect(apiClient.getJob).toHaveBeenCalledWith(JOB_ID);
    expect(apiClient.getProject).toHaveBeenCalledTimes(2);
  });

  it("does not expose a synthetic result when canonical refresh fails after job success", async () => {
    const apiClient = {
      getProject: vi
        .fn()
        .mockResolvedValueOnce(project(job("RUNNING")))
        .mockRejectedValueOnce(new TypeError("Network unavailable")),
      getCsrfToken: vi.fn().mockReturnValue("csrf-token"),
      getSession: vi.fn(),
      startProjectAnalysis: vi.fn(),
      getJob: vi.fn().mockResolvedValue(job("SUCCEEDED")),
    } as unknown as ApiClient;

    render(
      <Flow3Provider
        projectId={PROJECT_ID}
        remote
        apiClient={apiClient}
        pollIntervalMs={60_000}
      >
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("RUNNING")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "refresh" }));

    await waitFor(() => expect(apiClient.getProject).toHaveBeenCalledTimes(2));
    expect(screen.getByText("RUNNING")).toBeTruthy();
    expect(screen.getByText("RETRYABLE")).toBeTruthy();
    expect(screen.queryByText("SUCCEEDED")).toBeNull();
  });

  it("exposes retryability from a failed backend job without leaking internals", async () => {
    const apiClient = {
      getProject: vi.fn().mockResolvedValue(project(job("FAILED"))),
    } as unknown as ApiClient;

    render(
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient}>
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("FAILED")).toBeTruthy();
    expect(screen.getByText("RETRYABLE")).toBeTruthy();
  });

  it("persists feedback and overall decisions before exposing canonical state", async () => {
    const ready = project(null, true);
    ready.project.optimisticVersion = 7;
    const withFeedback = structuredClone(ready);
    withFeedback.project.optimisticVersion = 8;
    withFeedback.result!.ahaDecision = "YES_NEW_DECISION";
    const confirmed = structuredClone(withFeedback);
    confirmed.project.optimisticVersion = 9;
    (confirmed.project as { stage: string }).stage = "OVERALL_CONFIRMED";
    const apiClient = {
      getProject: vi
        .fn()
        .mockResolvedValueOnce(ready)
        .mockResolvedValueOnce(withFeedback)
        .mockResolvedValueOnce(confirmed),
      getCsrfToken: vi.fn().mockReturnValue("csrf-token"),
      getSession: vi.fn(),
      submitProjectResultFeedback: vi.fn().mockResolvedValue({
        projectVersionId: ready.project.currentProjectVersionId,
        ahaDecision: "YES_NEW_DECISION",
        recordedAt: "2026-07-22T09:00:00.000Z",
      }),
      confirmProjectOverall: vi.fn().mockResolvedValue({
        projectId: PROJECT_ID,
        stage: "OVERALL_CONFIRMED",
        optimisticVersion: 9,
        updatedAt: "2026-07-22T09:05:00.000Z",
        pausedResumeTarget: null,
      }),
    } as unknown as ApiClient;

    render(
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient}>
        <Probe />
      </Flow3Provider>,
    );
    expect(await screen.findByText("NO_AHA")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "feedback" }));
    expect(await screen.findByText("YES_NEW_DECISION")).toBeTruthy();
    expect(apiClient.submitProjectResultFeedback).toHaveBeenCalledWith(
      PROJECT_ID,
      {
        expectedVersion: 7,
        projectVersionId: ready.project.currentProjectVersionId,
        ahaDecision: "YES_NEW_DECISION",
      },
    );

    fireEvent.click(screen.getByRole("button", { name: "confirm" }));
    expect(await screen.findByText("OVERALL_CONFIRMED")).toBeTruthy();
    expect(await screen.findByText("CONFIRMED")).toBeTruthy();
    expect(apiClient.confirmProjectOverall).toHaveBeenCalledWith(PROJECT_ID, {
      expectedVersion: 8,
      decision: "CONFIRMED",
    });
  });

  it("does not apply an optimistic feedback decision when the mutation fails", async () => {
    const ready = project(null, true);
    ready.project.optimisticVersion = 7;
    const apiClient = {
      getProject: vi.fn().mockResolvedValue(ready),
      getCsrfToken: vi.fn().mockReturnValue("csrf-token"),
      getSession: vi.fn(),
      submitProjectResultFeedback: vi.fn().mockRejectedValue(
        new ApiRequestError(409, "Stale result", {
          code: "PROJECT_VERSION_CONFLICT",
          requestId: "decision-request-1",
        }),
      ),
    } as unknown as ApiClient;

    render(
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient}>
        <Probe />
      </Flow3Provider>,
    );
    expect(await screen.findByText("NO_AHA")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "feedback" }));
    expect(await screen.findByText("DECISION_ERROR")).toBeTruthy();
    expect(screen.getByText("NO_AHA")).toBeTruthy();
    expect(screen.getByText("LIGHT_RESULT_READY")).toBeTruthy();
  });

  it("resets prior decisions when change generation exposes a new result", async () => {
    const confirmed = changeProject(null);
    confirmed.result!.ahaDecision = "YES_NEW_DECISION";
    const proposalReady = changeProject(changeProposal);
    proposalReady.result!.ahaDecision = "YES_NEW_DECISION";
    const apiClient = {
      getProject: vi
        .fn()
        .mockResolvedValueOnce(confirmed)
        .mockResolvedValueOnce(proposalReady)
        .mockResolvedValueOnce(
          changeProject(null, changeJob("SUCCEEDED"), "LIGHT_RESULT_READY"),
        ),
      getCsrfToken: vi.fn().mockReturnValue("csrf-token"),
      getSession: vi.fn(),
      createProjectChangeProposal: vi.fn().mockResolvedValue(changeProposal),
      confirmProjectChange: vi.fn().mockResolvedValue(changeJob("PENDING")),
      getJob: vi
        .fn()
        .mockResolvedValueOnce(changeJob("RUNNING"))
        .mockResolvedValueOnce(changeJob("RUNNING"))
        .mockResolvedValueOnce(changeJob("SUCCEEDED")),
    } as unknown as ApiClient;

    render(
      <Flow3Provider
        projectId={PROJECT_ID}
        remote
        apiClient={apiClient}
        pollIntervalMs={1}
      >
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("YES_NEW_DECISION")).toBeTruthy();
    expect(screen.getByText("CONFIRMED")).toBeTruthy();
    expect(screen.getByText("NO_CHANGE_PREVIEW")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "preview change" }));
    expect(await screen.findByText("SMALL")).toBeTruthy();
    expect(apiClient.createProjectChangeProposal).toHaveBeenCalledWith(
      PROJECT_ID,
      { expectedVersion: 9, request: "Tăng lưu trữ ở bếp" },
    );

    fireEvent.click(screen.getByRole("button", { name: "confirm change" }));
    expect(await screen.findByText("VERSION_GENERATING")).toBeTruthy();
    expect(apiClient.confirmProjectChange).toHaveBeenCalledWith(
      PROJECT_ID,
      changeProposal.id,
      {
        expectedVersion: 10,
        previewVersion: changeProposal.previewVersion,
      },
      expect.objectContaining({
        idempotencyKey: expect.stringContaining(`change-${PROJECT_ID}-10-`),
      }),
    );

    expect(await screen.findByText("LIGHT_RESULT_READY")).toBeTruthy();
    expect(apiClient.getJob).toHaveBeenCalledTimes(3);
    expect(screen.getByText("NO_AHA")).toBeTruthy();
    expect(screen.getByText("NO_OVERALL")).toBeTruthy();
    expect(screen.getByText("NO_CHANGE_PREVIEW")).toBeTruthy();
  });
});
