import { createSyntheticResultFixture } from "./synthetic-result-fixture";

export type Confidence = "LOW" | "MEDIUM" | "HIGH";
export type ChangeScope = "SMALL" | "MEDIUM" | "FOUNDATIONAL";
export type ReviewResponse = "AGREE" | "CONCERN" | "QUESTION";
export type OverallDecision = "CONFIRMED" | "PAUSED" | null;

export interface InputReference {
  kind: "FACT" | "PRIORITY" | "CONSTRAINT" | "UNKNOWN";
  id: string;
  label: string;
}

export interface RecommendationView {
  id: string;
  rank: number;
  title: string;
  rationale: string;
  inputRefs: InputReference[];
  expectedBenefit: string;
  tradeOffs: string[];
  confidence: Confidence;
  confidenceReason: string;
  professionalChecks: string[];
  nextQuestion?: string;
}

export interface ConflictView {
  id: string;
  title: string;
  explanation: string;
  inputRefs: InputReference[];
  paths: Array<{ title: string; benefit: string; costOrTradeOff: string }>;
  confidence: Confidence;
  missingInformation: string[];
}

export interface DiagramState {
  schemaVersion: number;
  zones: Array<{
    id: string;
    label: string;
    role: "COMMON" | "SERVICE" | "PRIVATE" | "BUFFER";
    requirementRefs: string[];
  }>;
  relationships: Array<{
    fromZoneId: string;
    toZoneId: string;
    kind: "ADJACENT" | "BUFFERED" | "SEPARATED" | "CONNECTED";
  }>;
  assumptions: string[];
}

export interface LightResultView {
  id: string;
  conflict: ConflictView | null;
  recommendations: RecommendationView[];
  diagram: DiagramState;
  unknowns: string[];
}

export interface ChangeProposal {
  id: string;
  title: string;
  scope: ChangeScope;
  reasonCode: string;
}

export interface ChangePreview {
  proposal: ChangeProposal;
  scope: ChangeScope;
  changed: string[];
  retained: string[];
  impacts: string[];
  uncertainties: string[];
  reopenGroups: Array<"family" | "priorities" | "site">;
  quotaEffect: "NONE" | "ONE_SUCCESSFUL_CHANGE";
}

export interface ProjectVersion {
  id: string;
  label: string;
  diagram: DiagramState;
  changed: string[];
  retained: string[];
}

export interface Flow3State {
  projectId: string;
  projectName: string;
  stage:
    | "ANALYSIS_PENDING"
    | "ANALYSIS_RUNNING"
    | "LIGHT_RESULT_READY"
    | "OVERALL_CONFIRMED"
    | "CHANGE_PREVIEW"
    | "VERSION_READY"
    | "PRIVATE_REVIEW"
    | "COMPLETED";
  analysis: {
    jobId: string | null;
    status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED_RETRYABLE";
    currentStep: 0 | 1 | 2;
  };
  result: LightResultView;
  aha: "YES_NEW_DECISION" | "NO_NEW_VALUE" | null;
  overall: OverallDecision;
  changePreview: ChangePreview | null;
  versions: ProjectVersion[];
  currentProjectVersionId: string;
  reviewInvitation: {
    token: string;
    projectVersionId: string;
  } | null;
  reviewResponse: {
    response: ReviewResponse;
    note: string;
    projectVersionId: string;
  } | null;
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
  return {
    projectId,
    projectName: "Nhà phố của gia đình",
    stage: "ANALYSIS_PENDING",
    analysis: { jobId: null, status: "PENDING", currentStep: 0 },
    result,
    aha: null,
    overall: null,
    changePreview: null,
    versions: [
      {
        id: `version-${projectId}-v1`,
        label: "V1 · Concept đã xác nhận",
        diagram: result.diagram,
        changed: [],
        retained: [
          "Lõi sinh hoạt chung",
          "Khoảng đệm trước vùng riêng tư",
          "Unknown về kích thước khu đất",
        ],
      },
    ],
    currentProjectVersionId: `version-${projectId}-v1`,
    reviewInvitation: null,
    reviewResponse: null,
  };
}

export function classifyChange(
  preset: "storage" | "living" | "bedroom" | "custom",
  customTitle = "Thay đổi do gia đình mô tả",
): ChangeProposal {
  const proposals: Record<Exclude<typeof preset, "custom">, ChangeProposal> = {
    storage: {
      id: "change-storage",
      title: "Tăng lưu trữ ở bếp",
      scope: "SMALL",
      reasonCode: "LOCAL_STORAGE_RELATIONSHIP",
    },
    living: {
      id: "change-living",
      title: "Mở rộng không gian sinh hoạt chung",
      scope: "MEDIUM",
      reasonCode: "MULTI_ZONE_RELATIONSHIP",
    },
    bedroom: {
      id: "change-bedroom",
      title: "Thêm một phòng ngủ",
      scope: "FOUNDATIONAL",
      reasonCode: "PROGRAM_CAPACITY_CHANGE",
    },
  };
  return preset === "custom"
    ? {
        id: "change-custom",
        title: customTitle.trim() || "Thay đổi do gia đình mô tả",
        scope: "MEDIUM",
        reasonCode: "SYNTHETIC_CUSTOM_DEFAULT",
      }
    : proposals[preset];
}

export function previewChange(proposal: ChangeProposal): ChangePreview {
  if (proposal.scope === "FOUNDATIONAL") {
    return {
      proposal,
      scope: proposal.scope,
      changed: ["Chương trình không gian", "Quy mô và khả năng bố trí"],
      retained: ["Thói quen sinh hoạt", "Nguyên tắc riêng tư", "Lịch sử V1"],
      impacts: ["Có thể ảnh hưởng số tầng, diện tích và ngân sách"],
      uncertainties: ["Chưa thể dự đoán khi chưa re-brief"],
      reopenGroups: ["family", "priorities", "site"],
      quotaEffect: "NONE",
    };
  }
  const medium = proposal.scope === "MEDIUM";
  return {
    proposal,
    scope: proposal.scope,
    changed: medium
      ? ["Ranh giới bếp–ăn–khách", "Quan hệ giữa vùng chung và vùng đệm"]
      : ["Vùng tủ tại các điểm thao tác quanh bếp", "Quan hệ lưu trữ và mặt bàn"],
    retained: [
      "Vị trí tương đối bếp–ăn",
      "Lối đi chính",
      "Khoảng đệm trước vùng riêng tư",
    ],
    impacts: medium
      ? ["Vùng chung rộng hơn có thể giảm khoảng đệm riêng tư"]
      : ["Mặt bàn có thể giảm nhẹ"],
    uncertainties: ["Chi phí và kích thước chính xác chưa được ước tính"],
    reopenGroups: [],
    quotaEffect: "ONE_SUCCESSFUL_CHANGE",
  };
}

function createV2(state: Flow3State): ProjectVersion {
  const preview = state.changePreview!;
  return {
    id: `version-${state.projectId}-v2`,
    label: `V2 · ${preview.proposal.title}`,
    diagram: {
      ...state.result.diagram,
      schemaVersion: state.result.diagram.schemaVersion + 1,
      zones: state.result.diagram.zones.map((zone) =>
        zone.id === "zone-kitchen"
          ? { ...zone, label: `${zone.label} + điều chỉnh` }
          : zone,
      ),
    },
    changed: preview.changed,
    retained: preview.retained,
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
          jobId: `analysis-${state.projectId}-v1`,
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
        stage: action.value === "CONFIRMED" ? "OVERALL_CONFIRMED" : state.stage,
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
        state.changePreview.scope === "FOUNDATIONAL"
      ) {
        return state;
      }
      const versionId = `version-${state.projectId}-v2`;
      if (state.versions.some((version) => version.id === versionId)) return state;
      return {
        ...state,
        stage: "VERSION_READY",
        versions: [...state.versions, createV2(state)],
        currentProjectVersionId: versionId,
      };
    }
    case "SELECT_VERSION":
      return ["VERSION_READY", "PRIVATE_REVIEW", "COMPLETED"].includes(state.stage) &&
        state.versions.some((version) => version.id === action.versionId)
        ? { ...state, currentProjectVersionId: action.versionId }
        : state;
    case "CREATE_REVIEW_INVITATION":
      if (state.stage !== "VERSION_READY" || !/^rv_[A-Za-z0-9_-]{20,}$/.test(action.token)) return state;
      return {
        ...state,
        stage: "PRIVATE_REVIEW",
        reviewInvitation: {
          token: action.token,
          projectVersionId: state.currentProjectVersionId,
        },
      };
    case "SUBMIT_REVIEW":
      if (state.stage !== "PRIVATE_REVIEW" || !state.reviewInvitation || state.reviewResponse) return state;
      return {
        ...state,
        stage: "COMPLETED",
        reviewResponse: {
          response: action.response,
          note: action.note.trim().slice(0, 500),
          projectVersionId: state.reviewInvitation.projectVersionId,
        },
      };
  }
}

export function getCanonicalFlow3Route(state: Flow3State): string {
  const base = `/du-an/${state.projectId}`;
  switch (state.stage) {
    case "ANALYSIS_PENDING":
    case "ANALYSIS_RUNNING":
      return `${base}/phan-tich`;
    case "LIGHT_RESULT_READY":
      return `${base}/ket-qua`;
    case "OVERALL_CONFIRMED":
    case "CHANGE_PREVIEW":
      return `${base}/thay-doi`;
    case "VERSION_READY":
      return `${base}/phien-ban`;
    case "PRIVATE_REVIEW":
    case "COMPLETED":
      return `${base}/review`;
  }
}

export function isFlow3RouteAllowed(state: Flow3State, pathname: string): boolean {
  if (pathname === getCanonicalFlow3Route(state)) return true;
  const base = `/du-an/${state.projectId}`;
  // Keep the completed screen visible when it contains an explicit next-step CTA.
  // This avoids surprising navigation immediately after a radio/button action.
  if (state.stage === "LIGHT_RESULT_READY" && pathname === `${base}/phan-tich`) return true;
  if (state.stage === "OVERALL_CONFIRMED" && pathname === `${base}/ket-qua`) return true;
  if (state.stage === "VERSION_READY" && pathname === `${base}/thay-doi`) return true;
  return false;
}
