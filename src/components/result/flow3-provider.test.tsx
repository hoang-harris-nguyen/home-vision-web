import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ApiClient } from "@/api/client/api-client";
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
    step: status === "SUCCEEDED" ? ("COMPLETED" as const) : ("SYNTHESIZING_HOME_DNA" as const),
    projectId: PROJECT_ID,
    projectVersionId: status === "SUCCEEDED" ? "40000000-0000-4000-8000-000000000001" : null,
    resultResourceId: status === "SUCCEEDED" ? "50000000-0000-4000-8000-000000000001" : null,
    failure:
      status === "FAILED"
        ? { code: "ANALYSIS_FAILED_RETRYABLE" as const, message: "Có lỗi tạm thời.", isRetryable: true }
        : null,
    attempt: status === "PENDING" ? 0 : 1,
    maxAttempts: 3,
    createdAt: "2026-07-22T01:00:00.000Z",
    updatedAt: "2026-07-22T01:00:01.000Z",
    completedAt: ["SUCCEEDED", "FAILED"].includes(status) ? "2026-07-22T01:00:02.000Z" : null,
  };
}

function project(activeJob = null as ReturnType<typeof job> | null, ready = false) {
  return {
    project: {
      id: PROJECT_ID,
      name: "Nhà gia đình An",
      homeType: "townhouse" as const,
      stage: ready ? ("LIGHT_RESULT_READY" as const) : (activeJob?.status === "RUNNING" ? "ANALYSIS_RUNNING" as const : "ANALYSIS_PENDING" as const),
      optimisticVersion: 2,
      currentProjectVersionId: ready ? "40000000-0000-4000-8000-000000000001" : null,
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

function Probe() {
  const { state, analysisError, startAnalysis, refreshAnalysis } = useFlow3();
  return (
    <div>
      <p>{state.projectName}</p>
      <p>{state.analysis.status}</p>
      <p>{analysisError?.retryable ? "RETRYABLE" : "NO_ERROR"}</p>
      <button onClick={() => void startAnalysis()}>start</button>
      <button onClick={() => void refreshAnalysis()}>refresh</button>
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
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient} pollIntervalMs={60_000}>
        <Probe />
      </Flow3Provider>,
    );

    expect(await screen.findByText("Nhà gia đình An")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "start" }));

    await waitFor(() => expect(apiClient.startProjectAnalysis).toHaveBeenCalledTimes(1));
    expect(apiClient.getSession).toHaveBeenCalledTimes(1);
    expect(apiClient.startProjectAnalysis).toHaveBeenCalledWith(
      PROJECT_ID,
      { expectedVersion: 2, confirmedSnapshotId: SNAPSHOT_ID },
      expect.objectContaining({ idempotencyKey: expect.stringContaining(`analysis-${PROJECT_ID}-2-`) }),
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
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient} pollIntervalMs={60_000}>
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
      <Flow3Provider projectId={PROJECT_ID} remote apiClient={apiClient} pollIntervalMs={60_000}>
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
});
