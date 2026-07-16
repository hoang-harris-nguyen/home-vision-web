import type { Flow3State } from "./result-flow-model";
import { mockUuid } from "@/api/mock-contract";
import type { components } from "@/api/generated/schema";

const schemaVersion = 1;
const stages: readonly string[] = ["ANALYSIS_PENDING", "ANALYSIS_RUNNING", "LIGHT_RESULT_READY", "OVERALL_CONFIRMED", "CHANGE_PREVIEW", "VERSION_READY", "PRIVATE_REVIEW", "COMPLETED"] satisfies Flow3State["stage"][];
const confidences: readonly string[] = ["LOW", "MEDIUM", "HIGH"] satisfies components["schemas"]["RecommendationDto"]["confidence"][];
const refKinds: readonly string[] = ["FACT", "PRIORITY", "CONSTRAINT", "UNKNOWN"] satisfies components["schemas"]["InputReferenceDto"]["kind"][];
const zoneRoles: readonly string[] = ["COMMON", "SERVICE", "PRIVATE", "BUFFER"] satisfies components["schemas"]["DiagramZoneDto"]["role"][];
const relationshipKinds: readonly string[] = ["ADJACENT", "BUFFERED", "SEPARATED", "CONNECTED"] satisfies components["schemas"]["DiagramRelationshipDto"]["kind"][];

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function validReference(value: unknown): boolean {
  const ref = object(value);
  return Boolean(ref && typeof ref.id === "string" && typeof ref.label === "string" && refKinds.includes(String(ref.kind)));
}

function validDiagram(value: unknown): boolean {
  const diagram = object(value);
  if (!diagram || typeof diagram.schemaVersion !== "number" || !Array.isArray(diagram.zones) || !Array.isArray(diagram.relationships) || !strings(diagram.assumptions)) return false;
  const zoneIds = new Set<string>();
  for (const value of diagram.zones) {
    const zone = object(value);
    if (!zone || typeof zone.id !== "string" || !zone.id || zoneIds.has(zone.id) || typeof zone.label !== "string" || !zoneRoles.includes(String(zone.role)) || !strings(zone.requirementRefs) || zone.requirementRefs.length === 0) return false;
    zoneIds.add(zone.id);
  }
  if (zoneIds.size === 0) return false;
  return diagram.relationships.every((value) => {
    const relationship = object(value);
    return Boolean(relationship && typeof relationship.fromZoneId === "string" && typeof relationship.toZoneId === "string" && zoneIds.has(relationship.fromZoneId) && zoneIds.has(relationship.toZoneId) && relationshipKinds.includes(String(relationship.kind)));
  });
}

function validRecommendation(value: unknown): boolean {
  const item = object(value);
  return Boolean(item && typeof item.id === "string" && typeof item.rank === "number" && typeof item.title === "string" && typeof item.rationale === "string" && Array.isArray(item.inputRefs) && item.inputRefs.length > 0 && item.inputRefs.every(validReference) && typeof item.expectedBenefit === "string" && strings(item.tradeOffs) && item.tradeOffs.length > 0 && confidences.includes(String(item.confidence)) && typeof item.confidenceReason === "string" && strings(item.professionalChecks) && item.professionalChecks.length > 0 && (item.nextQuestion === null || typeof item.nextQuestion === "string"));
}

function validResult(value: unknown): boolean {
  const result = object(value);
  if (!result || typeof result.id !== "string" || typeof result.projectVersionId !== "string" || typeof result.conceptSummary !== "string" || !Array.isArray(result.recommendations) || result.recommendations.length < 3 || !result.recommendations.every(validRecommendation) || !validDiagram(result.diagram) || !strings(result.assumptions) || !strings(result.professionalChecks) || ![null, "YES_NEW_DECISION", "NO_NEW_VALUE"].includes(result.ahaDecision as null | string) || typeof result.createdAt !== "string") return false;
  const insight = object(result.insight);
  if (!insight) return false;
  if (insight.kind === "HIGHEST_IMPACT_UNKNOWN") {
    return typeof insight.unknown === "string" && insight.unknown.length > 0;
  }
  if (insight.kind !== "CONFLICT") return false;
  const conflict = object(insight.conflict);
  return Boolean(conflict && typeof conflict.id === "string" && typeof conflict.title === "string" && typeof conflict.explanation === "string" && Array.isArray(conflict.inputRefs) && conflict.inputRefs.every(validReference) && Array.isArray(conflict.paths) && conflict.paths.length === 2 && conflict.paths.every((value) => { const path = object(value); return Boolean(path && typeof path.title === "string" && typeof path.benefit === "string" && typeof path.costOrTradeOff === "string"); }) && confidences.includes(String(conflict.confidence)) && strings(conflict.missingInformation));
}

function lifecycleConsistent(state: Record<string, unknown>): boolean {
  const analysis = object(state.analysis)!;
  switch (state.stage) {
    case "ANALYSIS_PENDING": return analysis.status === "PENDING" && analysis.jobId === null && state.overall === null && state.changePreview === null && state.reviewResponse === null;
    case "ANALYSIS_RUNNING": return analysis.status === "RUNNING" && typeof analysis.jobId === "string";
    case "LIGHT_RESULT_READY": return analysis.status === "SUCCEEDED";
    case "OVERALL_CONFIRMED": return analysis.status === "SUCCEEDED" && state.overall === "CONFIRMED";
    case "CHANGE_PREVIEW": return analysis.status === "SUCCEEDED" && state.overall === "CONFIRMED" && object(state.changePreview) !== null;
    case "VERSION_READY": return analysis.status === "SUCCEEDED" && state.overall === "CONFIRMED" && (state.versions as unknown[]).length >= 2;
    case "PRIVATE_REVIEW": return (state.versions as unknown[]).length >= 1 && object(state.reviewInvitation) !== null;
    case "COMPLETED": return object(state.reviewInvitation) !== null && object(state.reviewResponse) !== null;
    default: return false;
  }
}

export function flow3StorageKey(projectId: string): string {
  return `home-vision-flow3-v1-${projectId}`;
}

export function serializeFlow3State(state: Flow3State): string {
  return JSON.stringify({ schemaVersion, state });
}

function isFlow3State(value: unknown, projectId: string): value is Flow3State {
  const raw = object(value);
  if (!raw) return false;
  const state = raw as Partial<Flow3State>;
  if (
    state.projectId !== projectId ||
    typeof state.projectName !== "string" ||
    !stages.includes(String(state.stage)) ||
    !state.analysis ||
    !validResult(state.result) ||
    !Array.isArray(state.versions) ||
    typeof state.currentProjectVersionId !== "string"
  ) {
    return false;
  }
  const statuses = ["PENDING", "RUNNING", "SUCCEEDED", "FAILED"] satisfies Flow3State["analysis"]["status"][];
  if (!statuses.includes(state.analysis.status)) return false;
  if (![0, 1, 2].includes(state.analysis.currentStep)) return false;
  if (state.analysis.jobId !== null && typeof state.analysis.jobId !== "string") return false;
  if (![null, "YES_NEW_DECISION", "NO_NEW_VALUE"].includes(state.aha ?? null)) return false;
  if (![null, "CONFIRMED", "PAUSED"].includes(state.overall ?? null)) return false;
  if (!state.versions.some((version) => version.id === state.currentProjectVersionId)) {
    return false;
  }
  const versionsValid = state.versions.every(
    (version) =>
      typeof version.id === "string" &&
      typeof version.versionNumber === "number" &&
      typeof version.label === "string" &&
      typeof version.isCurrent === "boolean" &&
      Array.isArray(version.changed) &&
      Array.isArray(version.retained) &&
      typeof version.createdAt === "string" &&
      version.projectId === mockUuid(projectId) &&
      typeof version.schemaVersion === "number" &&
      validResult(version.result),
  );
  if (!versionsValid) return false;
  if (state.reviewInvitation !== null) {
    if (!state.reviewInvitation || typeof state.reviewInvitation.id !== "string" || state.reviewInvitation.projectId !== mockUuid(projectId) || !["ACTIVE", "RESPONDED"].includes(state.reviewInvitation.status) || typeof state.reviewInvitation.reviewUrl !== "string" || !/^https:\/\/[^/]+\/review\/rv_[A-Za-z0-9_-]{20,}$/.test(state.reviewInvitation.reviewUrl) || typeof state.reviewInvitation.expiresAt !== "string" || typeof state.reviewInvitation.createdAt !== "string" || !state.versions.some((version) => version.id === state.reviewInvitation!.projectVersionId)) return false;
  }
  if (state.reviewResponse) {
    if (typeof state.reviewResponse.id !== "string" || typeof state.reviewResponse.invitationId !== "string" || !["AGREE", "CONCERN", "QUESTION"].includes(state.reviewResponse.decision) || (state.reviewResponse.note !== null && typeof state.reviewResponse.note !== "string") || typeof state.reviewResponse.submittedAt !== "string" || !state.versions.some((version) => version.id === state.reviewResponse!.projectVersionId)) return false;
    if (!state.reviewInvitation || state.reviewResponse.projectVersionId !== state.reviewInvitation.projectVersionId) return false;
  }
  return lifecycleConsistent(raw);
}

export function parseStoredFlow3State(
  raw: string | null,
  projectId: string,
): Flow3State | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { schemaVersion?: unknown; state?: unknown };
    if (parsed.schemaVersion !== schemaVersion) return null;
    return isFlow3State(parsed.state, projectId) ? parsed.state : null;
  } catch {
    return null;
  }
}
