import { createSyntheticResultFixture } from "./synthetic-result-fixture";
import type { components } from "@/api/generated/schema";
import { mockUuid } from "@/api/mock-contract";

export type ReviewResponse =
  components["schemas"]["SubmitReviewResponseRequestDto"]["decision"];
export type OverallDecision =
  | components["schemas"]["ConfirmOverallRequestDto"]["decision"]
  | null;

export type InputReference = components["schemas"]["InputReferenceDto"];
export type RecommendationView = components["schemas"]["RecommendationDto"];
export type ConflictView = components["schemas"]["ConflictDto"];
export type DiagramState = components["schemas"]["DiagramStateDto"];
export type LightResultView = components["schemas"]["LightResultDto"];

type ProjectFlowReadModel = components["schemas"]["ProjectFlowReadModelDto"];
export type RevokeReviewInvitationRequest =
  components["schemas"]["RevokeReviewInvitationRequestDto"];
export type ChangeProposal = NonNullable<
  ProjectFlowReadModel["activeChangeProposal"]
>;
export type ChangePreview = ChangeProposal;
export type ProjectVersion = components["schemas"]["ProjectVersionDto"];
type ProjectStage = components["schemas"]["ProjectIdentityDto"]["stage"];
type Job = components["schemas"]["JobDto"];
type AnalysisStatus = Extract<Job["status"], "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED">;
type ReviewInvitation = components["schemas"]["ReviewInvitationDto"];
type ReviewRecord = components["schemas"]["ReviewResponseDto"];

export interface Flow3State {
  projectId: string;
  projectName: string;
  stage: Extract<
    ProjectStage,
    | "ANALYSIS_PENDING"
    | "ANALYSIS_RUNNING"
    | "LIGHT_RESULT_READY"
    | "OVERALL_CONFIRMED"
    | "CHANGE_PREVIEW"
    | "VERSION_READY"
    | "PRIVATE_REVIEW"
    | "PAUSED"
    | "COMPLETED"
  >;
  analysis: {
    jobId: Job["id"] | null;
    status: AnalysisStatus;
    currentStep: 0 | 1 | 2;
  };
  result: LightResultView;
  aha: LightResultView["ahaDecision"];
  overall: OverallDecision;
  changePreview: ChangePreview | null;
  pausedResumeTarget: ProjectFlowReadModel["pausedResumeTarget"];
  versions: ProjectVersion[];
  currentProjectVersionId: string;
  reviewInvitation: ReviewInvitation | null;
  reviewResponse: ReviewRecord | null;
}

export type Flow3Action =
  | { type: "START_ANALYSIS" }
  | { type: "ADVANCE_ANALYSIS" }
  | { type: "RECORD_AHA"; value: NonNullable<Flow3State["aha"]> }
  | { type: "SET_OVERALL"; value: Exclude<OverallDecision, null> }
  | { type: "PREVIEW_CHANGE"; preview: ChangePreview }
  | { type: "CLEAR_CHANGE" }
  | { type: "CREATE_VERSION" }
  | { type: "SELECT_VERSION"; versionId: string }
  | { type: "CREATE_REVIEW_INVITATION"; token: string }
  | { type: "SUBMIT_REVIEW"; response: ReviewResponse; note: string };

export function createInitialFlow3State(projectId: string): Flow3State {
  const result = createSyntheticResultFixture(projectId);
  const versionId = mockUuid(`${projectId}:version:1`);
  return {
    projectId,
    projectName: "Nhà phố của gia đình",
    stage: "ANALYSIS_PENDING",
    analysis: { jobId: null, status: "PENDING", currentStep: 0 },
    result,
    aha: null,
    overall: null,
    changePreview: null,
    pausedResumeTarget: null,
    versions: [
      {
        id: versionId,
        versionNumber: 1,
        label: "V1 · Concept đã xác nhận",
        isCurrent: true,
        changed: [],
        retained: [
          "Lõi sinh hoạt chung",
          "Khoảng đệm trước vùng riêng tư",
          "Unknown về kích thước khu đất",
        ],
        createdAt: "2026-07-16T00:00:00.000Z",
        projectId: mockUuid(projectId),
        result,
        schemaVersion: 1,
      },
    ],
    currentProjectVersionId: versionId,
    reviewInvitation: null,
    reviewResponse: null,
  };
}

export function classifyChange(
  preset: "storage" | "living" | "bedroom" | "custom",
  customTitle = "Thay đổi do gia đình mô tả",
  projectId = "demo-townhouse",
  baseProjectVersionId = mockUuid(`${projectId}:version:1`),
): ChangeProposal {
  const base = {
    projectId: mockUuid(projectId),
    baseProjectVersionId,
    retained: [
      "Vị trí tương đối bếp–ăn",
      "Lối đi chính",
      "Khoảng đệm trước vùng riêng tư",
    ],
    uncertainties: ["Chi phí và kích thước chính xác chưa được ước tính"],
    previewVersion: `preview-${projectId}-1`,
    createdAt: "2026-07-16T00:05:00.000Z",
  } satisfies Partial<ChangeProposal>;
  const proposals: Record<Exclude<typeof preset, "custom">, ChangeProposal> = {
    storage: {
      ...base,
      id: mockUuid(`${projectId}:change:storage`),
      scope: "SMALL",
      reasonCode: "BOUNDED_PREFERENCE_ADJUSTMENT",
      changed: ["Tăng lưu trữ ở bếp", "Vùng tủ tại các điểm thao tác quanh bếp", "Quan hệ lưu trữ và mặt bàn"],
      impacts: ["Mặt bàn có thể giảm nhẹ"],
      quotaEffect: "CONSUME_ON_SUCCESS",
      canConfirm: true,
      rebriefGroups: [],
    },
    living: {
      ...base,
      id: mockUuid(`${projectId}:change:living`),
      scope: "MEDIUM",
      reasonCode: "LAYOUT_RELATIONSHIP_ADJUSTMENT",
      changed: ["Mở rộng không gian sinh hoạt chung", "Ranh giới bếp–ăn–khách", "Quan hệ giữa vùng chung và vùng đệm"],
      impacts: ["Vùng chung rộng hơn có thể giảm khoảng đệm riêng tư"],
      quotaEffect: "CONSUME_ON_SUCCESS",
      canConfirm: true,
      rebriefGroups: [],
    },
    bedroom: {
      ...base,
      id: mockUuid(`${projectId}:change:bedroom`),
      scope: "FOUNDATIONAL",
      reasonCode: "SPATIAL_PROGRAM_CHANGE",
      changed: ["Thêm một phòng ngủ", "Chương trình không gian", "Quy mô và khả năng bố trí"],
      retained: ["Thói quen sinh hoạt", "Nguyên tắc riêng tư", "Lịch sử V1"],
      impacts: ["Có thể ảnh hưởng số tầng, diện tích và ngân sách"],
      uncertainties: ["Chưa thể dự đoán khi chưa re-brief"],
      quotaEffect: "NO_QUOTA_FOR_REBRIEF",
      canConfirm: false,
      rebriefGroups: ["family", "priorities", "site"],
    },
  };
  return preset === "custom"
    ? {
        ...base,
        id: mockUuid(`${projectId}:change:custom`),
        scope: "MEDIUM",
        reasonCode: "OTHER_REVIEW_REQUIRED",
        changed: [customTitle.trim() || "Thay đổi do gia đình mô tả"],
        impacts: ["Cần kiểm tra tác động giữa các vùng liên quan"],
        quotaEffect: "CONSUME_ON_SUCCESS",
        canConfirm: true,
        rebriefGroups: [],
      }
    : proposals[preset];
}

function createV2(state: Flow3State): ProjectVersion {
  const preview = state.changePreview!;
  return {
    id: mockUuid(`${state.projectId}:version:2`),
    versionNumber: 2,
    label: `V2 · ${preview.changed[0]}`,
    isCurrent: true,
    changed: preview.changed,
    retained: preview.retained,
    createdAt: "2026-07-16T00:10:00.000Z",
    projectId: mockUuid(state.projectId),
    result: {
      ...state.result,
      projectVersionId: mockUuid(`${state.projectId}:version:2`),
      diagram: {
        ...state.result.diagram,
        schemaVersion: state.result.diagram.schemaVersion + 1,
        zones: state.result.diagram.zones.map((zone) =>
        zone.id === mockUuid("zone-kitchen")
            ? { ...zone, label: `${zone.label} + điều chỉnh` }
            : zone,
        ),
      },
    },
    schemaVersion: 1,
  };
}

export function flow3Reducer(state: Flow3State, action: Flow3Action): Flow3State {
  switch (action.type) {
    case "START_ANALYSIS":
      if (state.analysis.status !== "PENDING") return state;
      return {
        ...state,
        stage: "ANALYSIS_RUNNING",
        analysis: {
          jobId: mockUuid(`${state.projectId}:analysis:1`),
          status: "RUNNING",
          currentStep: 0,
        },
      };
    case "ADVANCE_ANALYSIS":
      if (state.analysis.status !== "RUNNING") return state;
      if (state.analysis.currentStep < 2) {
        return {
          ...state,
          analysis: {
            ...state.analysis,
            currentStep: (state.analysis.currentStep + 1) as 1 | 2,
          },
        };
      }
      return {
        ...state,
        stage: "LIGHT_RESULT_READY",
        analysis: { ...state.analysis, status: "SUCCEEDED" },
      };
    case "RECORD_AHA":
      if (state.stage !== "LIGHT_RESULT_READY") return state;
      return { ...state, aha: action.value };
    case "SET_OVERALL":
      if (state.stage !== "LIGHT_RESULT_READY") return state;
      return {
        ...state,
        overall: action.value,
        stage: action.value === "CONFIRMED" ? "OVERALL_CONFIRMED" : "PAUSED",
        pausedResumeTarget:
          action.value === "PAUSED" ? "LIGHT_RESULT_READY" : null,
      };
    case "PREVIEW_CHANGE":
      if (state.stage !== "OVERALL_CONFIRMED") return state;
      return { ...state, stage: "CHANGE_PREVIEW", changePreview: action.preview };
    case "CLEAR_CHANGE":
      if (state.stage !== "CHANGE_PREVIEW") return state;
      return { ...state, changePreview: null };
    case "CREATE_VERSION": {
      if (
        state.stage !== "CHANGE_PREVIEW" ||
        !state.changePreview ||
        !state.changePreview.canConfirm
      ) {
        return state;
      }
      const versionId = mockUuid(`${state.projectId}:version:2`);
      if (state.versions.some((version) => version.id === versionId)) return state;
      return {
        ...state,
        stage: "VERSION_READY",
        versions: [
          ...state.versions.map((version) => ({ ...version, isCurrent: false })),
          createV2(state),
        ],
        currentProjectVersionId: versionId,
      };
    }
    case "SELECT_VERSION":
      return ["VERSION_READY", "PRIVATE_REVIEW", "COMPLETED"].includes(state.stage) &&
        state.versions.some((version) => version.id === action.versionId)
        ? {
            ...state,
            currentProjectVersionId: action.versionId,
            versions: state.versions.map((version) => ({
              ...version,
              isCurrent: version.id === action.versionId,
            })),
          }
        : state;
    case "CREATE_REVIEW_INVITATION":
      if (state.stage !== "VERSION_READY" || !/^rv_[A-Za-z0-9_-]{20,}$/.test(action.token)) return state;
      return {
        ...state,
        stage: "PRIVATE_REVIEW",
        reviewInvitation: {
          id: mockUuid(`${state.projectId}:invitation:1`),
          projectId: mockUuid(state.projectId),
          projectVersionId: state.currentProjectVersionId,
          status: "ACTIVE",
          reviewUrl: `https://app.homevision.local/review/${action.token}`,
          expiresAt: "2026-07-19T00:10:00.000Z",
          createdAt: "2026-07-16T00:10:00.000Z",
          optimisticVersion: 1,
        },
      };
    case "SUBMIT_REVIEW":
      if (state.stage !== "PRIVATE_REVIEW" || !state.reviewInvitation || state.reviewResponse) return state;
      return {
        ...state,
        stage: "COMPLETED",
        reviewInvitation: { ...state.reviewInvitation, status: "RESPONDED" },
        reviewResponse: {
          id: mockUuid(`${state.projectId}:review-response:1`),
          invitationId: state.reviewInvitation.id,
          projectVersionId: state.reviewInvitation.projectVersionId,
          decision: action.response,
          note: action.note.trim().slice(0, 500) || null,
          submittedAt: "2026-07-16T00:15:00.000Z",
        },
      };
  }
}

export function getCanonicalFlow3Route(state: Flow3State): string {
  const base = `/projects/${state.projectId}`;
  switch (state.stage) {
    case "ANALYSIS_PENDING":
    case "ANALYSIS_RUNNING":
      return `${base}/analysis`;
    case "LIGHT_RESULT_READY":
      return `${base}/results`;
    case "PAUSED":
      return state.pausedResumeTarget === "LIGHT_RESULT_READY"
        ? `${base}/results`
        : `${base}/analysis`;
    case "OVERALL_CONFIRMED":
    case "CHANGE_PREVIEW":
      return `${base}/changes`;
    case "VERSION_READY":
      return `${base}/versions`;
    case "PRIVATE_REVIEW":
    case "COMPLETED":
      return `${base}/review`;
  }
}

export function isFlow3RouteAllowed(state: Flow3State, pathname: string): boolean {
  if (pathname === getCanonicalFlow3Route(state)) return true;
  const base = `/projects/${state.projectId}`;
  // Keep the completed screen visible when it contains an explicit next-step CTA.
  // This avoids surprising navigation immediately after a radio/button action.
  if (state.stage === "LIGHT_RESULT_READY" && pathname === `${base}/analysis`) return true;
  if (state.stage === "OVERALL_CONFIRMED" && pathname === `${base}/results`) return true;
  if (state.stage === "VERSION_READY" && pathname === `${base}/changes`) return true;
  return false;
}
