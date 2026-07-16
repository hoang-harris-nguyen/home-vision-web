import type { Flow3State } from "./result-flow-model";

const schemaVersion = 1;
const stages = ["ANALYSIS_PENDING", "ANALYSIS_RUNNING", "LIGHT_RESULT_READY", "OVERALL_CONFIRMED", "CHANGE_PREVIEW", "VERSION_READY", "PRIVATE_REVIEW", "COMPLETED"];
const confidences = ["LOW", "MEDIUM", "HIGH"];
const refKinds = ["FACT", "PRIORITY", "CONSTRAINT", "UNKNOWN"];
const zoneRoles = ["COMMON", "SERVICE", "PRIVATE", "BUFFER"];
const relationshipKinds = ["ADJACENT", "BUFFERED", "SEPARATED", "CONNECTED"];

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
  return Boolean(item && typeof item.id === "string" && typeof item.rank === "number" && typeof item.title === "string" && typeof item.rationale === "string" && Array.isArray(item.inputRefs) && item.inputRefs.length > 0 && item.inputRefs.every(validReference) && typeof item.expectedBenefit === "string" && strings(item.tradeOffs) && item.tradeOffs.length > 0 && confidences.includes(String(item.confidence)) && typeof item.confidenceReason === "string" && strings(item.professionalChecks) && item.professionalChecks.length > 0 && (item.nextQuestion === undefined || typeof item.nextQuestion === "string"));
}

function validResult(value: unknown): boolean {
  const result = object(value);
  if (!result || typeof result.id !== "string" || !Array.isArray(result.recommendations) || result.recommendations.length === 0 || !result.recommendations.every(validRecommendation) || !validDiagram(result.diagram) || !strings(result.unknowns)) return false;
  if (result.conflict === null) return result.unknowns.length > 0;
  const conflict = object(result.conflict);
  return Boolean(conflict && typeof conflict.id === "string" && typeof conflict.title === "string" && typeof conflict.explanation === "string" && Array.isArray(conflict.inputRefs) && conflict.inputRefs.every(validReference) && Array.isArray(conflict.paths) && conflict.paths.every((value) => { const path = object(value); return Boolean(path && typeof path.title === "string" && typeof path.benefit === "string" && typeof path.costOrTradeOff === "string"); }) && confidences.includes(String(conflict.confidence)) && strings(conflict.missingInformation));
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
  const statuses = ["PENDING", "RUNNING", "SUCCEEDED", "FAILED_RETRYABLE"];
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
      typeof version.label === "string" &&
      Array.isArray(version.changed) &&
      Array.isArray(version.retained) &&
      validDiagram(version.diagram),
  );
  if (!versionsValid) return false;
  if (state.reviewInvitation !== null) {
    if (!state.reviewInvitation || !/^rv_[A-Za-z0-9_-]{20,}$/.test(state.reviewInvitation.token) || !state.versions.some((version) => version.id === state.reviewInvitation!.projectVersionId)) return false;
  }
  if (state.reviewResponse) {
    if (!["AGREE", "CONCERN", "QUESTION"].includes(state.reviewResponse.response) || typeof state.reviewResponse.note !== "string" || !state.versions.some((version) => version.id === state.reviewResponse!.projectVersionId)) return false;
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
