import type { createApiClient } from "@/api/client/api-client";

type ApiClient = ReturnType<typeof createApiClient>;
type ProjectReadModel = Awaited<ReturnType<ApiClient["getProject"]>>;
export type ProjectStage = ProjectReadModel["project"]["stage"];

const stageLabels: Record<ProjectStage, string> = {
  READINESS: "Đang xác định mức phù hợp",
  HOME_DNA_DRAFT: "Đang làm Home DNA",
  UNDERSTANDING_REVIEW: "Đang xem lại cách hiểu",
  ANALYSIS_PENDING: "Chờ phân tích",
  ANALYSIS_RUNNING: "Đang phân tích",
  LIGHT_RESULT_READY: "Có kết quả đầu tiên",
  OVERALL_CONFIRMED: "Đã xác nhận phương án",
  CHANGE_DRAFT: "Đang mô tả thay đổi",
  CHANGE_PREVIEW: "Có thay đổi chờ duyệt",
  VERSION_GENERATING: "Đang tạo phiên bản mới",
  VERSION_READY: "Có phiên bản mới",
  PRIVATE_REVIEW: "Đang nhận góp ý riêng",
  COMPLETED: "Đã hoàn thành",
  PAUSED: "Đang tạm dừng",
};

const resumeSegments: Record<ProjectStage, string> = {
  READINESS: "home-dna",
  HOME_DNA_DRAFT: "home-dna",
  UNDERSTANDING_REVIEW: "home-dna",
  ANALYSIS_PENDING: "analysis",
  ANALYSIS_RUNNING: "analysis",
  LIGHT_RESULT_READY: "results",
  OVERALL_CONFIRMED: "review",
  CHANGE_DRAFT: "changes",
  CHANGE_PREVIEW: "changes",
  VERSION_GENERATING: "versions",
  VERSION_READY: "versions",
  PRIVATE_REVIEW: "review",
  COMPLETED: "results",
  PAUSED: "review",
};

const progressIndices: Record<ProjectStage, number> = {
  READINESS: 0,
  HOME_DNA_DRAFT: 0,
  UNDERSTANDING_REVIEW: 1,
  ANALYSIS_PENDING: 2,
  ANALYSIS_RUNNING: 2,
  LIGHT_RESULT_READY: 2,
  OVERALL_CONFIRMED: 2,
  CHANGE_DRAFT: 3,
  CHANGE_PREVIEW: 3,
  VERSION_GENERATING: 4,
  VERSION_READY: 4,
  PRIVATE_REVIEW: 5,
  COMPLETED: 5,
  PAUSED: 5,
};

export function projectResumePath(
  projectId: string,
  stage: ProjectStage,
): string {
  return `/projects/${encodeURIComponent(projectId)}/${resumeSegments[stage]}`;
}

export function projectStageLabel(stage: ProjectStage): string {
  return stageLabels[stage];
}

export function projectProgressIndex(stage: ProjectStage): number {
  return progressIndices[stage];
}
