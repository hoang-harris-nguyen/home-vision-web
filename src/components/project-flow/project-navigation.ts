import type { createApiClient } from "@/api/client/api-client";
import { viProjectCopy } from "@/i18n/locales/vi/project";

type ApiClient = ReturnType<typeof createApiClient>;
type ProjectReadModel = Awaited<ReturnType<ApiClient["getProject"]>>;
export type ProjectStage = ProjectReadModel["project"]["stage"];

const stageLabels = viProjectCopy.stageLabels satisfies Record<
  ProjectStage,
  string
>;

const resumeSegments: Record<ProjectStage, string> = {
  READINESS: "home-dna",
  HOME_DNA_DRAFT: "home-dna",
  UNDERSTANDING_REVIEW: "home-dna",
  ANALYSIS_PENDING: "analysis",
  ANALYSIS_RUNNING: "analysis",
  LIGHT_RESULT_READY: "results",
  OVERALL_CONFIRMED: "changes",
  CHANGE_DRAFT: "changes",
  CHANGE_PREVIEW: "changes",
  VERSION_GENERATING: "versions",
  VERSION_READY: "versions",
  PRIVATE_REVIEW: "review",
  COMPLETED: "results",
  PAUSED: "results",
};

const progressIndices: Record<ProjectStage, number> = {
  READINESS: 0,
  HOME_DNA_DRAFT: 0,
  UNDERSTANDING_REVIEW: 1,
  ANALYSIS_PENDING: 2,
  ANALYSIS_RUNNING: 2,
  LIGHT_RESULT_READY: 2,
  OVERALL_CONFIRMED: 3,
  CHANGE_DRAFT: 3,
  CHANGE_PREVIEW: 3,
  VERSION_GENERATING: 4,
  VERSION_READY: 4,
  PRIVATE_REVIEW: 5,
  COMPLETED: 5,
  PAUSED: 2,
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
