"use client";

import { browserApiClient } from "@/api/client/browser-api-client";
import { ApiRequestError, type ApiClient } from "@/api/client/api-client";
import type { components } from "@/api/generated/schema";
import { viRuntimeCopy } from "@/i18n/locales/vi/runtime";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  createInitialFlow3State,
  flow3Reducer,
  type Flow3Action,
  type Flow3State,
} from "./result-flow-model";
import {
  flow3StorageKey,
  parseStoredFlow3State,
  serializeFlow3State,
} from "./synthetic-flow-storage";

type ProjectReadModel = components["schemas"]["ProjectFlowReadModelDto"];
type Job = components["schemas"]["JobDto"];

export type AnalysisUiError = {
  message: string;
  requestId?: string;
  retryable: boolean;
};

type Flow3ContextValue = {
  state: Flow3State;
  dispatch: (action: Flow3Action) => void;
  remote: boolean;
  hydrated: boolean;
  remoteStatus: "idle" | "loading" | "ready" | "error";
  analysisError: AnalysisUiError | null;
  decisionError: AnalysisUiError | null;
  decisionStatus: "idle" | "loading";
  changeError: AnalysisUiError | null;
  changeStatus: "idle" | "loading";
  startAnalysis: () => Promise<void>;
  refreshAnalysis: () => Promise<void>;
  recordAha: (value: "YES_NEW_DECISION" | "NO_NEW_VALUE") => Promise<void>;
  confirmOverall: (value: "CONFIRMED" | "PAUSED") => Promise<void>;
  previewChange: (request: string) => Promise<void>;
  confirmChange: () => Promise<void>;
};

const Flow3Context = createContext<Flow3ContextValue | null>(null);

function analysisStep(step: Job["step"]): 0 | 1 | 2 {
  if (step === "CHECKING_CONFLICTS") return 1;
  if (
    ["CHECKING_BOUNDARIES", "GENERATING_VERSION", "COMPLETED"].includes(step)
  ) {
    return 2;
  }
  return 0;
}

function analysisStatus(
  status: Job["status"],
): Flow3State["analysis"]["status"] {
  if (status === "SUCCEEDED") return "SUCCEEDED";
  if (["FAILED", "CANCELLED"].includes(status)) return "FAILED";
  if (["LEASED", "RUNNING", "RETRY_SCHEDULED"].includes(status))
    return "RUNNING";
  return "PENDING";
}

function uiError(error: unknown): AnalysisUiError {
  if (error instanceof ApiRequestError) {
    return {
      message: error.message,
      requestId: error.requestId,
      retryable:
        error.code === "ANALYSIS_FAILED_RETRYABLE" || error.status >= 500,
    };
  }
  return {
    message: viRuntimeCopy["components_result_flow3Provider.copy001"],
    retryable: true,
  };
}

export function Flow3Provider({
  projectId,
  children,
  remote = false,
  apiClient = browserApiClient,
  pollIntervalMs = 1_500,
}: {
  projectId: string;
  children: ReactNode;
  remote?: boolean;
  apiClient?: ApiClient;
  pollIntervalMs?: number;
}) {
  const [state, setState] = useState(() => createInitialFlow3State(projectId));
  const [hydrated, setHydrated] = useState(false);
  const [remoteStatus, setRemoteStatus] = useState<
    Flow3ContextValue["remoteStatus"]
  >(remote ? "loading" : "idle");
  const [analysisError, setAnalysisError] = useState<AnalysisUiError | null>(
    null,
  );
  const [decisionError, setDecisionError] = useState<AnalysisUiError | null>(
    null,
  );
  const [decisionStatus, setDecisionStatus] = useState<"idle" | "loading">(
    "idle",
  );
  const [changeError, setChangeError] = useState<AnalysisUiError | null>(null);
  const [changeStatus, setChangeStatus] = useState<"idle" | "loading">("idle");
  const expectedVersion = useRef(0);
  const confirmedSnapshotId = useRef<string | null>(null);

  const applyJob = useCallback((job: Job) => {
    const change = job.type === "CHANGE_GENERATION";
    setState((current) => ({
      ...current,
      stage: change
        ? job.status === "SUCCEEDED"
          ? "VERSION_READY"
          : ["FAILED", "CANCELLED"].includes(job.status)
            ? "OVERALL_CONFIRMED"
            : "VERSION_GENERATING"
        : job.status === "SUCCEEDED"
          ? "LIGHT_RESULT_READY"
          : ["FAILED", "CANCELLED"].includes(job.status)
            ? "ANALYSIS_PENDING"
            : job.status === "PENDING"
              ? "ANALYSIS_PENDING"
              : "ANALYSIS_RUNNING",
      analysis: {
        jobId: job.id,
        status: analysisStatus(job.status),
        currentStep: analysisStep(job.step),
      },
    }));
    const error = job.failure
      ? {
        message: job.failure.message,
        retryable: job.failure.isRetryable,
        }
      : null;
    if (change) setChangeError(error);
    else setAnalysisError(error);
  }, []);

  const applyProject = useCallback((project: ProjectReadModel) => {
    expectedVersion.current = project.project.optimisticVersion;
    confirmedSnapshotId.current =
      project.confirmedUnderstanding?.snapshotId ?? null;
    setState((current) => {
      const activeJob = project.activeJob;
      const result = project.result;
      const stage = project.project.stage;
      const candidateStage = [
        "ANALYSIS_PENDING",
        "ANALYSIS_RUNNING",
        "LIGHT_RESULT_READY",
        "OVERALL_CONFIRMED",
        "CHANGE_PREVIEW",
        "VERSION_READY",
        "PRIVATE_REVIEW",
        "PAUSED",
        "COMPLETED",
      ].includes(stage)
        ? (stage as Flow3State["stage"])
        : "ANALYSIS_PENDING";
      const flow3Stage =
        candidateStage === "LIGHT_RESULT_READY" && !result
          ? "ANALYSIS_PENDING"
          : candidateStage;

      return {
        ...current,
        projectName: project.project.name,
        stage: flow3Stage,
        analysis: activeJob
          ? {
              jobId: activeJob.id,
              status: analysisStatus(activeJob.status),
              currentStep: analysisStep(activeJob.step),
            }
          : result
            ? { jobId: null, status: "SUCCEEDED", currentStep: 2 }
            : { jobId: null, status: "PENDING", currentStep: 0 },
        result: result ?? current.result,
        aha: result?.ahaDecision ?? null,
        overall:
          stage === "OVERALL_CONFIRMED"
            ? "CONFIRMED"
            : stage === "PAUSED"
              ? "PAUSED"
              : null,
        changePreview: project.activeChangeProposal,
        pausedResumeTarget: project.pausedResumeTarget,
        currentProjectVersionId:
          project.project.currentProjectVersionId ??
          current.currentProjectVersionId,
      };
    });
    const error = project.activeJob?.failure
      ? {
        message: project.activeJob.failure.message,
        retryable: project.activeJob.failure.isRetryable,
        }
      : null;
    if (project.activeJob?.type === "CHANGE_GENERATION") {
      setChangeError(error);
    } else {
      setAnalysisError(error);
    }
  }, []);

  const loadProject = useCallback(
    async (signal?: AbortSignal) => {
      const project = await apiClient.getProject(projectId, { signal });
      applyProject(project);
      return project;
    },
    [apiClient, applyProject, projectId],
  );

  useEffect(() => {
    if (!remote) {
      const timer = window.setTimeout(() => {
        const stored = parseStoredFlow3State(
          sessionStorage.getItem(flow3StorageKey(projectId)),
          projectId,
        );
        if (stored) setState(stored);
        setHydrated(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const controller = new AbortController();
    void apiClient
      .getProject(projectId, { signal: controller.signal })
      .then((project) => {
        applyProject(project);
        setRemoteStatus("ready");
        setHydrated(true);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setAnalysisError(uiError(error));
        setRemoteStatus("error");
        setHydrated(true);
      });
    return () => controller.abort();
  }, [apiClient, applyProject, projectId, remote]);

  useEffect(() => {
    if (remote || !hydrated) return;
    sessionStorage.setItem(
      flow3StorageKey(projectId),
      serializeFlow3State(state),
    );
  }, [hydrated, projectId, remote, state]);

  useEffect(() => {
    const jobId = state.analysis.jobId;
    if (
      !remote ||
      !hydrated ||
      !jobId ||
      !["PENDING", "RUNNING"].includes(state.analysis.status)
    ) {
      return;
    }
    const controller = new AbortController();
    let inFlight = false;
    const timer = window.setInterval(() => {
      if (inFlight) return;
      inFlight = true;
      void apiClient
        .getJob(jobId, { signal: controller.signal })
        .then(async (job) => {
          if (["SUCCEEDED", "FAILED", "CANCELLED"].includes(job.status)) {
            window.clearInterval(timer);
            await loadProject(controller.signal);
          } else applyJob(job);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          if (state.stage === "VERSION_GENERATING")
            setChangeError(uiError(error));
          else setAnalysisError(uiError(error));
        })
        .finally(() => {
          inFlight = false;
        });
    }, pollIntervalMs);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [
    apiClient,
    applyJob,
    hydrated,
    loadProject,
    pollIntervalMs,
    remote,
    state.analysis.jobId,
    state.analysis.status,
    state.analysis.currentStep,
    state.stage,
  ]);

  const startAnalysis = useCallback(async () => {
    if (!remote) {
      setState((current) => flow3Reducer(current, { type: "START_ANALYSIS" }));
      return;
    }
    setRemoteStatus("loading");
    setAnalysisError(null);
    try {
      if (!apiClient.getCsrfToken()) await apiClient.getSession();
      if (!confirmedSnapshotId.current) {
        const project = await loadProject();
        confirmedSnapshotId.current =
          project.confirmedUnderstanding?.snapshotId ?? null;
      }
      if (!confirmedSnapshotId.current) {
        throw new Error("Project understanding is not confirmed");
      }
      const job = await apiClient.startProjectAnalysis(
        projectId,
        {
          expectedVersion: expectedVersion.current,
          confirmedSnapshotId: confirmedSnapshotId.current,
        },
        {
          idempotencyKey: `analysis-${projectId}-${expectedVersion.current}-${globalThis.crypto.randomUUID()}`,
        },
      );
      if (job.status === "SUCCEEDED") await loadProject();
      else applyJob(job);
      setRemoteStatus("ready");
    } catch (error) {
      setAnalysisError(uiError(error));
      setRemoteStatus("error");
    }
  }, [apiClient, applyJob, loadProject, projectId, remote]);

  const refreshAnalysis = useCallback(async () => {
    if (!remote) {
      setState((current) =>
        flow3Reducer(current, { type: "ADVANCE_ANALYSIS" }),
      );
      return;
    }
    setRemoteStatus("loading");
    if (state.stage === "VERSION_GENERATING") setChangeError(null);
    else setAnalysisError(null);
    try {
      const jobId = state.analysis.jobId;
      if (jobId && ["PENDING", "RUNNING"].includes(state.analysis.status)) {
        const job = await apiClient.getJob(jobId);
        if (job.status === "SUCCEEDED") await loadProject();
        else applyJob(job);
      } else {
        await loadProject();
      }
      setRemoteStatus("ready");
    } catch (error) {
      if (state.stage === "VERSION_GENERATING") setChangeError(uiError(error));
      else setAnalysisError(uiError(error));
      setRemoteStatus("error");
    }
  }, [
    apiClient,
    applyJob,
    loadProject,
    remote,
    state.analysis.jobId,
    state.analysis.status,
    state.stage,
  ]);

  const ensureCsrfSession = useCallback(async () => {
    if (!apiClient.getCsrfToken()) await apiClient.getSession();
  }, [apiClient]);

  const previewChange = useCallback(
    async (request: string) => {
      if (!remote) return;
      setChangeStatus("loading");
      setChangeError(null);
      try {
        await ensureCsrfSession();
        await apiClient.createProjectChangeProposal(projectId, {
          expectedVersion: expectedVersion.current,
          request,
        });
        await loadProject();
      } catch (error) {
        setChangeError(uiError(error));
      } finally {
        setChangeStatus("idle");
      }
    },
    [apiClient, ensureCsrfSession, loadProject, projectId, remote],
  );

  const confirmChange = useCallback(async () => {
    const preview = state.changePreview;
    if (!remote || !preview?.canConfirm) return;
    setChangeStatus("loading");
    setChangeError(null);
    try {
      await ensureCsrfSession();
      const version = expectedVersion.current;
      const job = await apiClient.confirmProjectChange(
        projectId,
        preview.id,
        {
          expectedVersion: version,
          previewVersion: preview.previewVersion,
        },
        {
          idempotencyKey: `change-${projectId}-${version}-${globalThis.crypto.randomUUID()}`,
        },
      );
      if (job.status === "SUCCEEDED") await loadProject();
      else applyJob(job);
    } catch (error) {
      setChangeError(uiError(error));
    } finally {
      setChangeStatus("idle");
    }
  }, [
    apiClient,
    applyJob,
    ensureCsrfSession,
    loadProject,
    projectId,
    remote,
    state.changePreview,
  ]);

  const recordAha = useCallback(
    async (value: "YES_NEW_DECISION" | "NO_NEW_VALUE") => {
      if (!remote) {
        setState((current) =>
          flow3Reducer(current, { type: "RECORD_AHA", value }),
        );
        return;
      }
      if (!state.currentProjectVersionId) return;
      setDecisionStatus("loading");
      setDecisionError(null);
      try {
        await ensureCsrfSession();
        await apiClient.submitProjectResultFeedback(projectId, {
          expectedVersion: expectedVersion.current,
          projectVersionId: state.currentProjectVersionId,
          ahaDecision: value,
        });
        await loadProject();
      } catch (error) {
        setDecisionError(uiError(error));
      } finally {
        setDecisionStatus("idle");
      }
    },
    [
      apiClient,
      ensureCsrfSession,
      loadProject,
      projectId,
      remote,
      state.currentProjectVersionId,
    ],
  );

  const confirmOverall = useCallback(
    async (value: "CONFIRMED" | "PAUSED") => {
      if (!remote) {
        setState((current) =>
          flow3Reducer(current, { type: "SET_OVERALL", value }),
        );
        return;
      }
      if (!state.aha) return;
      setDecisionStatus("loading");
      setDecisionError(null);
      try {
        await ensureCsrfSession();
        await apiClient.confirmProjectOverall(projectId, {
          expectedVersion: expectedVersion.current,
          decision: value,
        });
        await loadProject();
      } catch (error) {
        setDecisionError(uiError(error));
      } finally {
        setDecisionStatus("idle");
      }
    },
    [apiClient, ensureCsrfSession, loadProject, projectId, remote, state.aha],
  );

  const dispatch = useCallback((action: Flow3Action) => {
    setState((current) => flow3Reducer(current, action));
  }, []);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      remote,
      hydrated,
      remoteStatus,
      analysisError,
      decisionError,
      decisionStatus,
      changeError,
      changeStatus,
      startAnalysis,
      refreshAnalysis,
      recordAha,
      confirmOverall,
      previewChange,
      confirmChange,
    }),
    [
      analysisError,
      changeError,
      changeStatus,
      confirmChange,
      confirmOverall,
      decisionError,
      decisionStatus,
      dispatch,
      hydrated,
      previewChange,
      recordAha,
      refreshAnalysis,
      remote,
      remoteStatus,
      startAnalysis,
      state,
    ],
  );

  return (
    <Flow3Context.Provider value={value}>{children}</Flow3Context.Provider>
  );
}

export function useFlow3(): Flow3ContextValue {
  const value = useContext(Flow3Context);
  if (!value) throw new Error("useFlow3 must be used inside Flow3Provider");
  return value;
}
